using System.Net;

using SplitBezel;
using System.Net.Sockets;
using System.Threading;
using System.Web.Script.Serialization;
using System;
using System.IO;
using System.Text;
using System.Xml;
using System.Windows.Forms;
using LiveSplit.UI;
using LiveSplit.UI.Components;
using LiveSplit.Model;
[assembly: ComponentFactory(typeof(SplitBezel.Factory))]
[assembly: System.Reflection.AssemblyInformationalVersion("0.8.0")]
[assembly: System.Reflection.AssemblyVersion("0.8.0.0")]
namespace SplitBezel {
 public sealed class Factory : IComponentFactory {
  public string ComponentName {get{return "SplitBezel";}}
  public string Description {get{return "Local OBS feed on 127.0.0.1:18478";}}
  public ComponentCategory Category {get{return ComponentCategory.Other;}}
  public IComponent Create(LiveSplitState state){return new Header();}
  public string UpdateName {get{return ComponentName;}}
  public string XMLURL {get{return null;}}
  public string UpdateURL {get{return null;}}
  public Version Version {get{return new Version(0,8,0,0);}}
 }
 public sealed class Header : LogicComponent {
  public override string ComponentName {get{return "SplitBezel";}}
  public override Control GetSettingsControl(LayoutMode mode){return null;}
  public override XmlNode GetSettings(XmlDocument d){return d.CreateElement("Settings");}
  public override void SetSettings(XmlNode n){}
  const string Host="127.0.0.1:18478";
  // Publish complete immutable snapshots to the serving thread.
  sealed class Frame {
   public readonly string rev,quick,tableJson;
   public string full { get {return tableJson==null?quick:quick.Substring(0,quick.Length-1)+","+tableJson.Substring(1);} }
   public Frame(string key,string delta,string table){
    rev=key;quick=delta;tableJson=table;
   }
  }
  volatile Frame frame=new Frame(null,"null",null);
  IRun tableRun;
  long tableDue,tableSeq;
  int tableIndex,tableCount;
  string tableKey,tableJson,tableRev;
  // Optional diagnostic sampling only while an opted-in reader is present.
  long metricsUntil;
  volatile string metrics="";
  volatile bool closed;
  TcpListener listener;
  long next;
  readonly JavaScriptSerializer serializer=new JavaScriptSerializer();
  TimingMethod method;
  double? Ms(Time t){return t[method].HasValue?(double?)t[method].Value.TotalMilliseconds:null;}
  readonly Profiles profiles=new Profiles();
  readonly System.Collections.Generic.Dictionary<System.Drawing.Image,int> ids=new System.Collections.Generic.Dictionary<System.Drawing.Image,int>();
  readonly System.Collections.Concurrent.ConcurrentDictionary<int,byte[]> images=new System.Collections.Concurrent.ConcurrentDictionary<int,byte[]>();
  readonly Records records=new Records();
  int serial;
  readonly string generation=Guid.NewGuid().ToString("N");
  int Icon(System.Drawing.Image image){
   if(image==null)return 0;
   int id;if(ids.TryGetValue(image,out id))return id;
   try{
    if(ids.Count>=2048){ids.Clear();images.Clear();}
    using(var bmp=new System.Drawing.Bitmap(image,64,64))
    using(var ms=new MemoryStream()){
     bmp.Save(ms,System.Drawing.Imaging.ImageFormat.Png);
     id=++serial;images[id]=ms.ToArray();ids.Add(image,id);return id;
    }
   }catch(Exception){return 0;}
  }
  IRun lastRun;
  long refreshSum;
  int lastIndex=-2;
  TimerPhase lastPhase;
  TimingMethod lastMethod;
  bool lastSimple;
  double? sum;
  double? Sum(LiveSplitState s,long now){
   try{
    bool simple=s.Settings.SimpleSumOfBest;
    if(lastRun!=s.Run||lastIndex!=s.CurrentSplitIndex||lastPhase!=s.CurrentPhase||lastMethod!=method||lastSimple!=simple||now>=refreshSum||refreshSum-now>1000){
     var result=SumOfBest.CalculateSumOfBest(s.Run,simple,true,method);sum=result.HasValue?(double?)result.Value.TotalMilliseconds:null;
     lastRun=s.Run;lastIndex=s.CurrentSplitIndex;lastPhase=s.CurrentPhase;lastMethod=method;lastSimple=simple;refreshSum=now+1000;
    }
    return sum;
   }catch(Exception){lastRun=null;return null;}
  }
  static double? Prediction(LiveSplitState s,TimingMethod tm){
   try{
    const string best="Best Segments";
    if(s.CurrentPhase==TimerPhase.NotRunning)return Millis(s.Run[s.Run.Count-1].Comparisons[best][tm]);
    var last=s.Run[s.Run.Count-1];
    if(s.CurrentPhase==TimerPhase.Ended)return Millis(last.SplitTime[tm]);
    var delta=LiveSplitStateHelper.GetLastDelta(s,s.CurrentSplitIndex,best,tm)??TimeSpan.Zero;
    var live=s.CurrentTime[tm]-s.CurrentSplit.Comparisons[best][tm];
    if(live>delta)delta=live.Value;
    return Millis(last.Comparisons[best][tm]+delta);
   }catch(Exception){return null;}
  }
  static double? Millis(TimeSpan? t){return t.HasValue?(double?)t.Value.TotalMilliseconds:null;}
  public override void Update(IInvalidator inv,LiveSplitState s,float w,float h,LayoutMode mode){
   long now=DateTime.UtcNow.Ticks/10000;
   if(closed || (now<next && next-now<3000))return;
   next=now+30;
   try{
    if(listener==null){
     var server=new TcpListener(IPAddress.Loopback,18478);
     server.Server.ExclusiveAddressUse=true;
     server.Start(4);listener=server;
     new Thread(Serve){IsBackground=true}.Start();
    }
    var r=s.Run;
    if(r==null||r.Count==0){records.Read(null,true);frame=new Frame(null,"null",null);tableRun=null;return;}
    method=s.CurrentTimingMethod;
    int index=s.CurrentSplitIndex, current=Math.Min(r.Count-1,Math.Max(0,index));
    var watch=Interlocked.Read(ref metricsUntil)>now?System.Diagnostics.Stopwatch.StartNew():null;
    string key=s.CurrentPhase+"|"+method+"|"+s.CurrentComparison+"|"+r.GameName+"|"+r.CategoryName;
    // Recheck edits without a timer event at most half a second later.
    if(tableRun!=r||tableIndex!=index||tableCount!=r.Count||tableKey!=key||now>=tableDue||tableDue-now>500){
    var profile=profiles.Match(r,method);
    int limit=r.Count;
    var segmentBest=Ms(r[current].BestSegmentTime);
    var segmentPB=Ms(r[current].PersonalBestSplitTime)-(current==0?(double?)0:Ms(r[current-1].PersonalBestSplitTime));
    int start=Math.Max(0,Math.Min(index-3,r.Count-limit));
    var rows=new System.Collections.Generic.List<object>();
    for(int j=0;j<Math.Min(limit,r.Count);j++){
     int i=j==limit-1?r.Count-1:start+j;
     var x=r[i];
     bool best=x.SplitTime[method].HasValue&&LiveSplitStateHelper.CheckBestSegment(s,i,method);
     var comparisons=new System.Collections.Generic.Dictionary<string,double?>();foreach(string name in r.CustomComparisons)comparisons[name]=Ms(x.Comparisons[name]);
     rows.Add(new {i,best,comparisons,icon=Icon(x.Icon),name=x.Name,pb=Ms(x.PersonalBestSplitTime),actual=Ms(x.SplitTime)});
    }
    var board=profile==null?null:profile.Board;
    var record=records.Read(board,s.CurrentPhase==TimerPhase.NotRunning);
    double? wr=record==null?(double?)null:record.ms;
    string wrMode=records.Mode;
    if(board==null&&profile==null)foreach(string cmp in r.CustomComparisons)if(cmp=="WR"||cmp=="World Record"){
     wr=Ms(r[r.Count-1].Comparisons[cmp]);if(wr.HasValue){wrMode="manual";break;}
    }
    var table=serializer.Serialize(new {limit,segmentBest,segmentPB,gameName=r.GameName,attempts=r.AttemptCount,count=r.Count,currentName=r[current].Name,timing=method.ToString(),platform=r.Metadata.PlatformName,region=r.Metadata.RegionName,variables=r.Metadata.VariableValueNames,comparison=s.CurrentComparison,manual=profile!=null&&profile.mode=="manual"?profile:null,hidden=profile!=null&&profile.mode=="off",wr,wrMode,record,category=r.CategoryName,pb=Ms(r[r.Count-1].PersonalBestSplitTime),rows});
    if(tableRun!=r||table!=tableJson){tableJson=table;tableRev=generation+"-"+(++tableSeq);}
    tableRun=r;tableKey=key;tableDue=now+500;tableCount=r.Count;tableIndex=index;
    }
    var elapsed=Ms(s.CurrentTime);
    double? segment=elapsed;
    if(s.CurrentPhase==TimerPhase.Ended){
     var duration=LiveSplitStateHelper.GetPreviousSegmentTime(s,r.Count-1,method);
     segment=duration.HasValue?(double?)duration.Value.TotalMilliseconds:null;
    }else if(index>=0&&index<r.Count){
     var duration=LiveSplitStateHelper.GetLiveSegmentTime(s,index,method);
     segment=duration.HasValue?(double?)duration.Value.TotalMilliseconds:null;
    }
    var bpt=Prediction(s,method);
    var sob=Sum(s,now);
    double? previous=null;
    try { int last=s.CurrentPhase==TimerPhase.Ended?r.Count-1:index-1; if(last>=0&&last<r.Count){var diff=LiveSplitStateHelper.GetPreviousSegmentDelta(s,last,"Personal Best",method); if(diff.HasValue)previous=diff.Value.TotalMilliseconds;} } catch(Exception ex){System.Diagnostics.Debug.WriteLine(ex);}
    string fast=serializer.Serialize(new {generation,rev5=tableRev,previous,segment,bpt,sob,stamp=now-62135596800000L,phase=s.CurrentPhase.ToString(),index,ms=elapsed});
    frame=new Frame(tableRev,fast,tableJson);
    if(watch!=null)metrics=watch.Elapsed.TotalMilliseconds.ToString("F3",System.Globalization.CultureInfo.InvariantCulture);
   }catch(Exception ex){frame=new Frame(null,"null",null);tableRun=null;next=now+2000;System.Diagnostics.Debug.WriteLine(ex);}
  }
  // Only the validated binary snapshot crosses the JSON boundary.
  static string WithPad(string snap,string pad,bool enabled){
   return (snap=="null"?"{":snap.Substring(0,snap.Length-1)+",")+"\"inputEnabled\":"+(enabled?"true":"false")+",\"pad\":\""+pad+"\"}";
  }
  void Serve(){using(var pad=new InputReader()){
   try{
    var store=new LayoutStore();string page;
    using(var reader=new StreamReader(typeof(Header).Assembly.GetManifestResourceStream("overlay.html")))page=reader.ReadToEnd();
    while(!closed){
     try{
      using(var client=listener.AcceptTcpClient()){
       client.NoDelay=true;client.ReceiveTimeout=400;client.SendTimeout=400;
       using(var stream=client.GetStream()){
        var bytes=new byte[8192];int n=0;
        string req="";
        while(n<bytes.Length){
         int len=stream.Read(bytes,n,bytes.Length-n);if(len==0)break;
         n+=len;req=Encoding.ASCII.GetString(bytes,0,n);
         if(req.Contains("\r\n\r\n"))break;
        }
        int offset=req.IndexOf("\r\n\r\n",StringComparison.Ordinal);if(offset<0)continue;offset+=4;
        var lines=req.Substring(0,offset).Split(new[]{"\r\n"},StringSplitOptions.None);
        bool host=false,bad=false;
        foreach(string line in lines){
         if(line.StartsWith("Host:",StringComparison.OrdinalIgnoreCase))host=line.Substring(5).Trim()==Host;
         if(line.StartsWith("Origin:",StringComparison.OrdinalIgnoreCase)&&line.Substring(7).Trim()!="http://"+Host)bad=true;
        }
        string request=lines[0];
        bool data=request=="GET /state HTTP/1.1"||request.StartsWith("GET /state?v=",StringComparison.Ordinal)&&request.EndsWith(" HTTP/1.1",StringComparison.Ordinal);
        if(!host||bad)continue;
        if(store.Handle(stream,lines,Host,bytes,n,offset)){if(!store.InputEnabled)pad.Dispose();continue;}
        byte[] image=null;
        var icon=System.Text.RegularExpressions.Regex.Match(lines[0],@"^GET /icon/"+generation+@"/([0-9]{1,9}) HTTP/1\.1$");
        if(icon.Success)images.TryGetValue(int.Parse(icon.Groups[1].Value),out image);
        if(!data&&image==null&&lines[0]!="GET / HTTP/1.1"&&lines[0]!="GET /editor HTTP/1.1")continue;
        string snap=null;
        if(data){
         var current=frame;
         bool stats=request.EndsWith("&stats=1 HTTP/1.1",StringComparison.Ordinal);
         string suffix=stats?"&stats=1 HTTP/1.1":" HTTP/1.1";
         snap=current.rev!=null&&request=="GET /state?v="+current.rev+suffix?current.quick:current.full;
         snap=WithPad(snap,pad.Read(store.InputEnabled),store.InputEnabled);
         if(stats){
          Interlocked.Exchange(ref metricsUntil,DateTime.UtcNow.Ticks/10000+3000);
          string value=metrics;
          if(value.Length>0)snap=snap.Substring(0,snap.Length-1)+",\"buildMs\":"+value+"}";
         }
        }
        byte[] body=image??Encoding.UTF8.GetBytes(data?snap:page);
        byte[] head=Encoding.ASCII.GetBytes("HTTP/1.1 200 OK\r\nContent-Type: "+(image!=null?"image/png":data?"application/json":"text/html")+"; charset=utf-8\r\nX-Frame-Options: DENY\r\nCache-Control: no-store\r\nCross-Origin-Resource-Policy: same-origin\r\nConnection: close\r\nContent-Length: "+body.Length+"\r\n\r\n");
        stream.Write(head,0,head.Length);stream.Write(body,0,body.Length);
       }
      }
     }catch(Exception){if(!closed)Thread.Sleep(10);}
    }
   }catch(Exception e){System.Diagnostics.Debug.WriteLine(e);}
  }
  } public override void Dispose(){closed=true;records.Stop();if(listener!=null)listener.Stop();}
 }
}
















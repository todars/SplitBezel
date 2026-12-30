using System;
using System.IO;
using System.Net;
using System.Text;
using System.Threading;
using System.Collections.Generic;
using System.Web.Script.Serialization;
using LiveSplit.Model;

namespace SplitBezel {
 internal sealed class Board {
  internal readonly string Game,Category; internal string Key;
  internal readonly string[] Filters;
  internal bool GT;
  internal Board(string game,string category,params string[] filters){
   Game=game;Category=category;Filters=filters;
   using(var hash=System.Security.Cryptography.SHA256.Create())Key=BitConverter.ToString(hash.ComputeHash(Encoding.UTF8.GetBytes(game+"-"+category+"-"+string.Join("-",filters)))).Replace("-","");
  }
  internal string Url {get{return "https://www.speedrun.com/api/v1/leaderboards/"+Game+"/category/"+Category+"?" +(Filters.Length==0?"":"var-"+string.Join("&var-",Filters)+"&")+"top=1&embed=players";}}
 }
 internal sealed class Result {
  public double ms;
  public string runner,id,utc,key;
 }
 internal sealed class Records {
  // Deserialize only the fields needed from a public leaderboard.
  public class Envelope {public Ranking data;}
  public class Ranking {public string game,category;public Entry[] runs;public Players players;}
  public class Entry {public int place;public RunData run;}
  public class RunData {public string game,category,id;public Times times;public Status status;public Player[] players;public Dictionary<string,string> values;}
  public class Status {public string status;}
  public class Times {public double primary_t,realtime_t,ingame_t;}
  public class Players {public Player[] data;}
  public class Player {public string rel,id,name;public Names names;}
  public class Names {public string international;}
  internal static Result Parse(Board b,string json){
   var d=new JavaScriptSerializer().Deserialize<Envelope>(json).data;
   if(d.game!=b.Game||d.category!=b.Category||d.runs.Length==0)throw new InvalidDataException();
   var names=new List<string>();var ids=new List<string>();double seconds=0;
   foreach(var entry in d.runs){
    var r=entry.run;
    if(entry.place!=1||r.game!=b.Game||r.category!=b.Category||r.status.status!="verified"||string.IsNullOrEmpty(r.id))throw new InvalidDataException();
    foreach(string pair in b.Filters){
     string[] kv=pair.Split('=');
     if(r.values[kv[0]]!=kv[1])throw new InvalidDataException();
    }
    double t=r.times.primary_t;
    if(!(t>0&&t<315360000)||t!=(b.GT?r.times.ingame_t:r.times.realtime_t)||(seconds>0&&seconds!=t)||r.players.Length==0)throw new InvalidDataException();
    seconds=t;ids.Add(r.id);
    foreach(var person in r.players){
     string name=null;
     if(person.rel=="guest")name=person.name;
     else if(!string.IsNullOrEmpty(person.id))foreach(var p in d.players.data)if(p.id==person.id)name=p.names.international;
     if(string.IsNullOrWhiteSpace(name)||name.Length>100)throw new InvalidDataException();
     if(!names.Contains(name))names.Add(name);
    }
   }
   return new Result{key=b.Key,ms=seconds*1000,runner=string.Join(" / ",names),id=string.Join(",",ids),utc=DateTime.UtcNow.ToString("o")};
  }
  static double Age(Result r){
   return (DateTime.UtcNow-DateTime.ParseExact(r.utc,"o",System.Globalization.CultureInfo.InvariantCulture,System.Globalization.DateTimeStyles.RoundtripKind)).TotalMinutes;
  }
  internal static string Folder=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"SplitBezel","8","WR-v2");
  static Result Load(Board b){
   try{
    string path=Path.Combine(Folder,b.Key+".json");
    if(new FileInfo(path).Length>16384)return null;
    var r=new JavaScriptSerializer().Deserialize<Result>(File.ReadAllText(path));
    if(r.key==b.Key&&r.ms>0&&r.ms<315360000000&&!string.IsNullOrEmpty(r.id)&&!string.IsNullOrWhiteSpace(r.runner)&&Age(r)>=0&&Age(r)<10080)return r;
   }catch(Exception){}
   return null;
  }
  static void Save(Result r){
   string path=Path.Combine(Folder,r.key+".json"),tmp=path+"."+Guid.NewGuid().ToString("N");
   try{
    Directory.CreateDirectory(Folder);
    File.WriteAllText(tmp,new JavaScriptSerializer().Serialize(r));
    if(File.Exists(path))File.Replace(tmp,path,null);else File.Move(tmp,path);
   }catch(Exception){try{File.Delete(tmp);}catch(Exception){}}
  }
  sealed class Job {
   internal readonly Board board;
   internal volatile Result value,backup;
   internal volatile bool done,stop;
   internal Job(Board b){board=b;}
   internal void Fetch(object unused){
    try{
     backup=Load(board);
     if(stop)return;
     var req=(HttpWebRequest)WebRequest.Create(board.Url);
     Uri proxy;
     if(Uri.TryCreate(Environment.GetEnvironmentVariable("HTTPS_PROXY"),UriKind.Absolute,out proxy)
        && proxy.Scheme=="http")req.Proxy=new WebProxy(proxy);
     req.Timeout=10000;req.ReadWriteTimeout=10000;req.AllowAutoRedirect=false;
     req.UserAgent="SplitBezel/0.8.0";req.KeepAlive=false;
     using(var cancel=new Timer(delegate {if(stop)req.Abort();},null,100,100))
     using(var res=req.GetResponse())
     using(var input=res.GetResponseStream())
     using(var memory=new MemoryStream()){
      byte[] block=new byte[8192];int n;
      while((n=input.Read(block,0,block.Length))>0){
       if(stop||memory.Length+n>1048576)return;
       memory.Write(block,0,n);
      }
      var parsed=Parse(board,Encoding.UTF8.GetString(memory.ToArray()));
      if(!stop){value=parsed;Save(parsed);}
     }
    }catch(Exception e){System.Diagnostics.Debug.WriteLine("WR unavailable: "+e.GetType().Name);}
    finally{done=true;}
   }
  }
  readonly Dictionary<Board,Result> cache=new Dictionary<Board,Result>();
  readonly HashSet<Board> verified=new HashSet<Board>();
  Board current;
  Job job;
  Result displayed;
  bool frozen;
  DateTime retry;
  internal string Mode {get;private set;}
  internal void Stop(){if(job!=null){job.stop=true;job=null;}}
  internal Result Read(Board b,bool idle){
   if(current!=b){Stop();current=b;displayed=null;frozen=false;retry=DateTime.MinValue;Mode="unsupported";}
   if(b==null)return null;
   if(!idle&&frozen)return displayed;
   if(job!=null&&job.backup!=null&&!cache.ContainsKey(b))cache[b]=job.backup;
   if(job!=null&&job.done){
    if(job.value!=null){cache[b]=job.value;verified.Add(b);retry=DateTime.UtcNow.AddMinutes(30);}
    else{verified.Remove(b);retry=DateTime.UtcNow.AddMinutes(2);}
    job=null;
   }
   Result saved;
   cache.TryGetValue(b,out saved);
   if(saved!=null&&(Age(saved)<0||Age(saved)>=10080))saved=null;
   if(!idle){if(job!=null){Stop();retry=DateTime.MinValue;}frozen=true;}
   else{
    frozen=false;
    if(job==null&&DateTime.UtcNow>=retry){
     job=new Job(b);ThreadPool.QueueUserWorkItem(job.Fetch);
    }
   }
   displayed=saved;
   Mode=saved==null?(job==null?"empty":"loading"):
    !verified.Contains(b)||Age(saved)>=30?"cached":"online";
   return displayed;
  }
 }
}


using System;
using System.IO;
using System.Text;
using System.Net.Sockets;
using System.Web.Script.Serialization;
using System.Collections.Generic;
namespace SplitBezel {
 sealed class LayoutStore {
  internal static string DefaultFile=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"SplitBezel","8","layout.json");
  readonly string file=DefaultFile;
  string rev="empty";
  byte[] layout=Encoding.UTF8.GetBytes("null");
  internal bool InputEnabled { get; private set; }
  string InputFile {get{return Path.Combine(Path.GetDirectoryName(file),"input-enabled.json");}}
  public LayoutStore(){
   try{InputEnabled=File.Exists(InputFile)&&new FileInfo(InputFile).Length==4&&File.ReadAllText(InputFile)=="true";}catch(IOException){}catch(UnauthorizedAccessException){}
   foreach(string path in new[]{file,file+".bak"}){
    try{
     if(!File.Exists(path)||new FileInfo(path).Length>1500000)continue;
     var bytes=File.ReadAllBytes(path);Check(bytes);layout=bytes;
     rev=Guid.NewGuid().ToString("N");backupLoaded=path!=file;break;
    }catch(Exception){}
   }
  }
  bool backupLoaded;
  static void Require(bool ok){if(!ok)throw new InvalidDataException();}
  static void Walk(Dictionary<string,object> node,int depth,HashSet<string> ids){
   Require(depth<32 && ids.Count<256 && node!=null);
   var id=(string)node["id"];
   Require(System.Text.RegularExpressions.Regex.IsMatch(id,"^[a-zA-Z0-9-]{1,64}$")&&ids.Add(id));
   string type=(string)node["type"];
   Require(!String.IsNullOrWhiteSpace(type));
   foreach(string k in new[]{"x","y","w","h","min","max","size","weight","gap","pad","font","rows"}){
    int v=(int)node[k];Require(v<=8192 && v>=((k=="x"||k=="y")?-8192:0));
   }
   Require((int)node["w"]>0&&(int)node["h"]>0&&(int)node["weight"]>0&&(int)node["rows"]>=2&&(int)node["rows"]<=24);
   if(type=="group"){
    var children=node["children"] as System.Collections.IList;
    Require(children!=null);
    foreach(object child in children)Walk(child as Dictionary<string,object>,depth+1,ids);
   }else Require(!node.ContainsKey("children"));
  }
  static void Check(byte[] bytes){
   var obj=new JavaScriptSerializer().Deserialize<Dictionary<string,object>>(new UTF8Encoding(false,true).GetString(bytes));
   if((string)obj["version"]!="7.0"||!(obj["root"] is Dictionary<string,object>)||((string)obj["theme"]!="gold"&&(string)obj["theme"]!="blue"))throw new InvalidDataException();
   var root=(Dictionary<string,object>)obj["root"];Walk(root,0,new HashSet<string>());if((string)root["type"]!="group"||!root.ContainsKey("children")||!root.ContainsKey("id"))throw new InvalidDataException();
  }
  static void Reply(NetworkStream s,byte[] body,string status){
   byte[] h=Encoding.ASCII.GetBytes("HTTP/1.1 "+status+"\r\nContent-Type: application/json\r\nCache-Control: no-store\r\nCross-Origin-Resource-Policy: same-origin\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\nContent-Length: "+body.Length+"\r\n\r\n");
   s.Write(h,0,h.Length);s.Write(body,0,body.Length);
  }
  public bool Handle(NetworkStream s,string[] lines,string host,byte[] buf,int n,int offset){
   if(lines[0]=="GET /layout HTTP/1.1"){Reply(s,layout,"200 OK");return true;}
   if(lines[0]=="GET /revision HTTP/1.1"){Reply(s,Encoding.ASCII.GetBytes("\""+rev+"\""),"200 OK");return true;}
   var getAsset=System.Text.RegularExpressions.Regex.Match(lines[0],@"^GET /asset/([a-f0-9]{32}) HTTP/1\.1$");
   var assets=Path.Combine(Path.GetDirectoryName(file),"assets");
   if(getAsset.Success){
    string path=Path.Combine(assets,getAsset.Groups[1].Value+".json");
    if(File.Exists(path)&&new FileInfo(path).Length<=12000000)Reply(s,File.ReadAllBytes(path),"200 OK");
    else Reply(s,Encoding.ASCII.GetBytes("null"),"404 Not Found");
    return true;
   }
   if(lines[0]=="GET /input HTTP/1.1"){Reply(s,Encoding.ASCII.GetBytes(InputEnabled?"true":"false"),"200 OK");return true;}
   bool setting=lines[0]=="POST /input HTTP/1.1";
   bool asset=lines[0]=="POST /asset HTTP/1.1";
   if(!setting&&!asset&&lines[0]!="POST /layout HTTP/1.1")return false;
   try{
    bool origin=false,custom=false,json=false;int len=0;
    foreach(string line in lines){
     if(line=="")break;
     int colon=line.IndexOf(':');if(colon<0)continue;
     string val=line.Substring(colon+1).Trim();
     switch(line.Substring(0,colon).ToLowerInvariant()){
      case "origin":origin=val=="http://"+host;break;
      case "x-splitbezel":custom=val=="8";break;
      case "content-type":json=val=="application/json";break;
      case "content-length":len=int.Parse(val);break;
      case "transfer-encoding":throw new InvalidDataException();
     }
    }
    if(!origin||!custom||!json||len<=0||len>(setting?5:asset?12000000:1500000)||n-offset>len)throw new InvalidDataException();
    var bytes=new byte[len];Buffer.BlockCopy(buf,offset,bytes,0,n-offset);
    for(int p=n-offset;p<len;){int k=s.Read(bytes,p,len-p);if(k==0)throw new EndOfStreamException();p+=k;}
    if(setting){
     var value=Encoding.ASCII.GetString(bytes);Require(value=="true"||value=="false");
     Directory.CreateDirectory(Path.GetDirectoryName(file));
     var temp=InputFile+"."+Guid.NewGuid().ToString("N")+".tmp";
     try{File.WriteAllBytes(temp,bytes);if(File.Exists(InputFile))File.Replace(temp,InputFile,null);else File.Move(temp,InputFile);}
     finally{if(File.Exists(temp))File.Delete(temp);}
     InputEnabled=value=="true";Reply(s,bytes,"200 OK");return true;
    }
    if(asset){
     string data=Encoding.ASCII.GetString(bytes);
     Require(data.Length>28 && data[0]=='"' && data[data.Length-1]=='"');
     int comma=data.IndexOf(',');
     Require(comma>0 && comma<40 && System.Text.RegularExpressions.Regex.IsMatch(data.Substring(1,comma-1),@"^data:image/(png|gif|webp|jpeg);base64$"));
     byte[] image=Convert.FromBase64String(data.Substring(comma+1,data.Length-comma-2));
     Require(image.Length>12 && ((image[0]==137&&image[1]==80)||(image[0]==255&&image[1]==216)||Encoding.ASCII.GetString(image,0,3)=="GIF"||Encoding.ASCII.GetString(image,8,4)=="WEBP"));
     string key=Guid.NewGuid().ToString("N");
     Directory.CreateDirectory(assets);File.WriteAllBytes(Path.Combine(assets,key+".json"),bytes);
     Reply(s,Encoding.ASCII.GetBytes(new JavaScriptSerializer().Serialize(key)),"200 OK");return true;
    }
    Check(bytes);Directory.CreateDirectory(Path.GetDirectoryName(file));
    string tmp=file+"."+Guid.NewGuid().ToString("N")+".tmp";
    try{File.WriteAllBytes(tmp,bytes);if(File.Exists(file))File.Replace(tmp,file,backupLoaded?null:file+".bak");else File.Move(tmp,file);}
    finally{if(File.Exists(tmp))File.Delete(tmp);}
    backupLoaded=false;layout=bytes;rev=Guid.NewGuid().ToString("N");Reply(s,Encoding.ASCII.GetBytes("\""+rev+"\""),"200 OK");
   }catch(Exception){Reply(s,Encoding.ASCII.GetBytes("false"),"400 Bad Request");}
   return true;
  }
 }
}





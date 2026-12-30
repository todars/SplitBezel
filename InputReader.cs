using System;
using System.IO.MemoryMappedFiles;
using System.Threading;
namespace SplitBezel {
 sealed class InputReader:IDisposable {
  const int Size=32+128*24;
  readonly byte[] data=new byte[Size];
  MemoryMappedFile map;
  MemoryMappedViewAccessor view;
  int sequence;
  long session,stamp,retry;
  string last="";
  static long Now(){return DateTime.UtcNow.Ticks/10000-62135596800000L;}
  internal bool Open {get{return view!=null;}}
  public void Dispose(){
   if(view!=null)view.Dispose();
   if(map!=null)map.Dispose();
   view=null;map=null;last="";session=stamp=retry=sequence=0;
  }
  string Reset(long now){Dispose();retry=now+250;return "";}
  public string Read(bool enabled){
   if(!enabled){Dispose();return "";}
   long now=Now();
   if(now<retry)return "";
   try{
    if(!Open){
     map=MemoryMappedFile.OpenExisting(@"Local\SplitBezel.Input.v1",MemoryMappedFileRights.Read);
     view=map.CreateViewAccessor(0,Size,MemoryMappedFileAccess.Read);
    }
    for(int attempt=0;attempt<3;attempt++){
     int n=view.ReadInt32(0);
     if(n<0)return Reset(now);
     if(n==0)continue;
     Thread.MemoryBarrier();
     long id=view.ReadInt64(8);
     if(id==session&&n==sequence&&session!=0)return Fresh(now);
     if(view.ReadArray(0,data,0,Size)!=Size)return Reset(now);
     Thread.MemoryBarrier();
     if(n!=view.ReadInt32(0)||id!=view.ReadInt64(8)||BitConverter.ToInt32(data,0)!=n||BitConverter.ToInt64(data,8)!=id)continue;
     int pos=32+((n-1)%128)*24;
     if(id<=0||BitConverter.ToInt32(data,4)!=0x315A4253||BitConverter.ToInt32(data,pos)!=n||
        BitConverter.ToUInt16(data,pos+12)!=1||(id==session&&n<sequence))return Reset(now);
     stamp=BitConverter.ToInt64(data,pos+4);
     session=id;sequence=n;
     last=Convert.ToBase64String(data);
     return Fresh(now);
    }
    return Fresh(now);
   }catch(Exception){return Reset(now);}
  }
  string Fresh(long now){return stamp<now-500||stamp>now+16?Reset(now):last;}
 }
}

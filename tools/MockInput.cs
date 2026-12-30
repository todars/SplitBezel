using System;
using System.Diagnostics;
using System.IO.MemoryMappedFiles;
using System.Threading;

class MockInput {
 static volatile bool stop;
 static int Main(string[] args) {
  int hz=args.Length>0&&args[0]=="60"?60:30;
  bool created;
  using(var writer=new Mutex(true,@"Local\SplitBezel.Input.v1.Writer",out created)){
   if(!created){Console.Error.WriteLine("Input source already active.");return 1;}
   using(var map=MemoryMappedFile.CreateOrOpen(@"Local\SplitBezel.Input.v1",3104))
   using(var v=map.CreateViewAccessor(0,3104)){
    Console.CancelKeyPress+=(s,e)=>{e.Cancel=true;stop=true;};
    Console.WriteLine("SplitBezel mock input "+hz+" Hz | A, B+ZR, short X, sticks | Ctrl+C to stop");
    v.Write(0,0);Thread.MemoryBarrier();
    v.WriteArray(4,new byte[3100],0,3100);
    v.Write(4,0x315A4253);v.Write(8,DateTime.UtcNow.Ticks);
    var clock=Stopwatch.StartNew();
    try{
     for(int i=1;!stop&&i<int.MaxValue;i++){
      int pos=32+24*((i-1)%128),step=(i-1)%(hz*4);
      ushort keys=(ushort)(step<hz?1:step>=hz*2&&step<hz*3?514:step==hz*3+4?4:0);
      double t=clock.Elapsed.TotalSeconds*3;
      v.Write(0,0);Thread.MemoryBarrier();
      v.Write(pos,i);v.Write(pos+4,DateTime.UtcNow.Ticks/10000-62135596800000L);
      v.Write(pos+12,(ushort)1);v.Write(pos+14,keys);
      for(int axis=0;axis<4;axis++)v.Write(pos+16+axis*2,(short)(26000*Math.Sin(t+axis*Math.PI/2)));
      Thread.MemoryBarrier();v.Write(0,i);
      long due=i*1000L/hz;
      if(due-clock.ElapsedMilliseconds>0)Thread.Sleep((int)Math.Max(0,due-clock.ElapsedMilliseconds));
     }
    }finally{v.Write(0,-1);}
   }
  }
  return 0;
 }
}

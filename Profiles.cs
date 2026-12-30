using System;
using System.IO;
using System.Collections.Generic;
using System.Web.Script.Serialization;
using System.Text.RegularExpressions;
using LiveSplit.Model;
namespace SplitBezel {
 internal sealed class Profile {
  public string game,category,platform,region,timing,mode,label,time,holder,gameId,categoryId;
  public bool emulator;
  public Dictionary<string,string> variables;
  public string[] filters;
  internal Board Board;
  internal void Prepare(){
   if(mode=="manual"||mode=="off")return;
   if(mode!="auto"||!Regex.IsMatch(gameId,"\\A[a-zA-Z0-9]{8}\\z")||!Regex.IsMatch(categoryId,"\\A[a-zA-Z0-9]{8}\\z")||filters.Length>40)throw new InvalidDataException();
   foreach(var f in filters)if(!Regex.IsMatch(f,@"\A[a-zA-Z0-9]{8}=[a-zA-Z0-9]{8}\z"))throw new InvalidDataException();
   Board=new Board(gameId,categoryId,filters);
   Board.GT=timing=="GameTime";
   if(Board.GT)Board.Key+="-gt";
  }
  internal bool Matches(IRun r,TimingMethod method){
   var m=r.Metadata;
   if(game!=(r.GameName??"").Trim()||category!=(r.CategoryName??"").Trim()||timing!=method.ToString()||platform!=(m.PlatformName??"")||region!=(m.RegionName??"")||emulator!=m.UsesEmulator||variables==null||variables.Count!=m.VariableValueNames.Count)return false;
   foreach(var p in variables){string v;if(!m.VariableValueNames.TryGetValue(p.Key,out v)||v!=p.Value)return false;}
   return true;
  }
 }
 internal sealed class Profiles {
  public class Config { public int rows; public Profile[] profiles; }
  internal int Rows=9;
  Profile[] entries=new Profile[0];
  bool invalid;
  readonly Profile disabled=new Profile{mode="off"};
  internal Profiles(){
   try{
    var path=Path.Combine(Path.GetDirectoryName(typeof(Profiles).Assembly.Location),"SplitBezel-Profiles.json");
    if(!File.Exists(path))return;
    invalid=true;
    if(new FileInfo(path).Length>524288)return;
    var cfg=new JavaScriptSerializer().Deserialize<Config>(File.ReadAllText(path));
    if(cfg.rows<2||cfg.rows>24||cfg.profiles.Length>256)return;
    foreach(var p in cfg.profiles)p.Prepare();
    Rows=cfg.rows;entries=cfg.profiles;invalid=false;
   }catch(Exception){invalid=true;}
  }
  internal Profile Match(IRun r,TimingMethod method){
   if(invalid)return disabled;
   foreach(var p in entries)if(p.Matches(r,method))return p;
   return null;
  }
 }
}

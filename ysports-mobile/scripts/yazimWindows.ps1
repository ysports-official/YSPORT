# Sozcukleri Windows'un kendi Turkce yazim sozlugune sorar. Girdi: satir basina bir sozcuk (UTF-8). Cikti: "sozcuk<TAB>oneriler" - yalniz bilinmeyenler.
param([Parameter(Mandatory)][string]$Girdi, [Parameter(Mandatory)][string]$Cikti)
Add-Type -TypeDefinition @'
using System; using System.IO; using System.Text; using System.Collections.Generic; using System.Runtime.InteropServices; using System.Runtime.InteropServices.ComTypes;
[ComImport, Guid("B7C82D61-FBE8-4B47-9B27-6C0D2E0DE0A3"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
public interface IHata { uint Bas(); uint Uzunluk(); int Islem(); [return: MarshalAs(UnmanagedType.LPWStr)] string Yerine(); }
[ComImport, Guid("803E3BD4-2828-4410-8290-418D1D73C762"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
public interface IHatalar { [PreserveSig] int Next(out IHata h); }
[ComImport, Guid("B6FD0B71-E2BC-4653-8D05-F197E412770B"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
public interface IDenetci { [return: MarshalAs(UnmanagedType.LPWStr)] string Dil(); IHatalar Check([MarshalAs(UnmanagedType.LPWStr)] string m); IEnumString Suggest([MarshalAs(UnmanagedType.LPWStr)] string s); }
[ComImport, Guid("8E018A9D-2415-4677-BF08-794EA61F94BB"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
public interface IFabrika { IEnumString Diller(); [return: MarshalAs(UnmanagedType.Bool)] bool Var([MarshalAs(UnmanagedType.LPWStr)] string d); IDenetci Yap([MarshalAs(UnmanagedType.LPWStr)] string d); }
[ComImport, Guid("7AB36653-1796-484B-BDFA-E74F1DB7C1DC")] public class Fabrika { }
public static class Yazim {
  public static void Bak(string g, string c) {
    var f = (IFabrika)new Fabrika(); if (!f.Var("tr-TR")) throw new Exception("Windows Turkce yazim sozlugu kurulu degil.");
    var d = f.Yap("tr-TR"); var o = new List<string>();
    foreach (var s in File.ReadAllLines(g, Encoding.UTF8)) { if (s == "") continue; IHata h; if (d.Check(s).Next(out h) != 0) continue;
      var l = new List<string>(); var e = d.Suggest(s); var b = new string[1]; while (l.Count < 4 && e.Next(1, b, IntPtr.Zero) == 0) l.Add(b[0]); o.Add(s + "\t" + string.Join(",", l)); }
    File.WriteAllLines(c, o.ToArray(), new UTF8Encoding(false)); } }
'@
[Yazim]::Bak($Girdi, $Cikti)

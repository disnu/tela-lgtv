Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System;using System.Drawing;using System.Drawing.Imaging;using System.Runtime.InteropServices;using System.Threading.Tasks;
public class Cena{public string nome;public double[] topo,meio,baixo;public double[][] mont;public double[] sol;public double solF,nuvem,cobre,claro;public double[] corN,corS;public double chuva,luz;}
public static class Fundo{
 static double H(int i,int s){double v=Math.Sin(i*127.1+s*311.7)*43758.5453;return v-Math.Floor(v);}
 static double N(double x,int seed){int i=(int)Math.Floor(x);double f=x-i;f=f*f*(3-2*f);return H(i,seed)*(1-f)+H(i+1,seed)*f;}
 static double F(double x,int s,int o){double a=.5,t=0;for(int k=0;k<o;k++){t+=a*N(x,s+k*17);x*=2.03;a*=.5;}return t;}
 static double H2(int x,int y){unchecked{uint n=(uint)(x*374761393+y*668265263);n=(n^(n>>13))*1274126177;n^=n>>16;return n/4294967295.0;}}
 static double N2(double x,double y){int i=(int)Math.Floor(x),j=(int)Math.Floor(y);double f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return (H2(i,j)*(1-f)+H2(i+1,j)*f)*(1-g)+(H2(i,j+1)*(1-f)+H2(i+1,j+1)*f)*g;}
 static double F2(double x,double y){double a=.5,t=0;for(int k=0;k<6;k++){t+=a*N2(x,y);x=x*2.02+13.7;y=y*2.02+7.3;a*=.5;}return t;}
 static double L(double a,double b,double t){t=Math.Max(0,Math.Min(1,t));return a+(b-a)*t;}
 static double S(double a,double b,double t){t=Math.Max(0,Math.Min(1,(t-a)/(b-a)));return t*t*(3-2*t);}
 static byte C(double v){return (byte)Math.Max(0,Math.Min(255,Math.Round(v)));}
 public static void Make(Cena c,string path){int w=1920,h=1080;var b=new Bitmap(w,h,PixelFormat.Format24bppRgb);
  var d=b.LockBits(new Rectangle(0,0,w,h),ImageLockMode.WriteOnly,b.PixelFormat);int st=d.Stride;var p=new byte[st*h];
  double[] baseY={560,650,745,850};double[] amp={230,210,190,170};double[] fr={420,330,260,190};
  var ridge=new double[4,w];for(int l=0;l<4;l++)for(int x=0;x<w;x++)ridge[l,x]=baseY[l]+amp[l]*(0.5-F(x/fr[l]+l*31.7,l*7+3,6));
  var rain=new float[w*h];if(c.chuva>0){var rr=new Random(11);for(int k=0;k<620;k++){double x0=rr.Next(-60,w+60),y0=rr.Next(-60,h),len=26+rr.NextDouble()*46,v=(.25+.75*rr.NextDouble())*c.chuva;for(double t=0;t<len;t+=.5){double fx=x0-t*.22,fy=y0+t;int xi=(int)Math.Floor(fx),yi=(int)fy;if(xi<0||xi>=w-1||yi<0||yi>=h)continue;double u=fx-xi,fa=v*Math.Sin(Math.PI*t/len);rain[yi*w+xi]=Math.Max(rain[yi*w+xi],(float)(fa*(1-u)));rain[yi*w+xi+1]=Math.Max(rain[yi*w+xi+1],(float)(fa*u));}}}
  Parallel.For(0,h,y=>{var r=new Random(5+y*7919);for(int x=0;x<w;x++){double t=y/640.0;double R,G,B;
   if(t<.5){double q=t/.5;R=L(c.topo[0],c.meio[0],q);G=L(c.topo[1],c.meio[1],q);B=L(c.topo[2],c.meio[2],q);}else{double q=(t-.5)/.5;R=L(c.meio[0],c.baixo[0],q);G=L(c.meio[1],c.baixo[1],q);B=L(c.meio[2],c.baixo[2],q);}
   double dx=x-c.sol[0],dy=y-c.sol[1],r2=Math.Sqrt(dx*dx+dy*dy);double halo=c.solF*(.50*Math.Exp(-r2/150)+.30*Math.Exp(-r2/480));
   R=L(R,255,halo);G=L(G,240,halo);B=L(B,196,halo*.8);
   if(c.solF>0){double disc=1-S(57,60,r2);R=L(R,255,disc);G=L(G,243,disc);B=L(B,205,disc);}
   if(c.nuvem>0){double yy=y*(1+.35*y/640.0);double f=F2(x/430.0+3.1,yy/165.0+9.4);double a=S(c.cobre,c.cobre+c.claro,f)*c.nuvem*(1-S(430,640,y)*.75)*(1-.85*c.solF*Math.Exp(-Math.Pow((x-410)/470.0,2)-Math.Pow((y-390)/190.0,2)))*(1-.9*c.solF*Math.Exp(-Math.Pow((x-1770)/190.0,2)-Math.Pow((y-180)/190.0,2)));
     double lit=F2(x/430.0+3.1+.05,yy/165.0+9.4+.16);double sh=Math.Max(0,Math.Min(1,.5+(f-lit)*3.2));
     R=L(R,L(c.corS[0],c.corN[0],sh),a);G=L(G,L(c.corS[1],c.corN[1],sh),a);B=L(B,L(c.corS[2],c.corN[2],sh),a);}
   for(int l=0;l<4;l++){double e=y-ridge[l,x];if(e>-1){double cc=Math.Min(1,e+1);double m=Math.Min(1,Math.Max(0,e/260));var k=c.mont[l];double hz=m*(1-l*.24)*c.luz;double gl=c.solF*Math.Exp(-Math.Pow((x-c.sol[0])/700.0,2))*(16-l*4);
     R=L(R,k[0]+hz+gl,cc);G=L(G,k[1]+hz+gl*.9,cc);B=L(B,k[2]+hz*.9+gl*.5,cc);}}
   double rn=rain[y*w+x];if(rn>0){R=L(R,205,rn);G=L(G,220,rn);B=L(B,238,rn);}
   double dk=1;double lf=Math.Exp(-Math.Pow(x/900.0,2))*0.14;double bt=y>620?(y-620)/460.0*0.35:0;dk*=(1-lf)*(1-bt);
   double n=(r.NextDouble()+r.NextDouble()-1)*1.3;int i=y*st+x*3;p[i]=C(B*dk+n);p[i+1]=C(G*dk+n);p[i+2]=C(R*dk+n);}});
  Marshal.Copy(p,0,d.Scan0,p.Length);b.UnlockBits(d);ImageCodecInfo j=null;foreach(var k in ImageCodecInfo.GetImageEncoders())if(k.MimeType=="image/jpeg")j=k;
  var q2=new EncoderParameters(1);q2.Param[0]=new EncoderParameter(System.Drawing.Imaging.Encoder.Quality,90L);b.Save(path,j,q2);b.Dispose();}
 static double[] A(params double[] v){return v;}
 public static void Tudo(string dir){
  var dia=new[]{A(74,128,150),A(50,102,112),A(31,74,78),A(16,44,48)};var cz=new[]{A(82,97,113),A(60,73,88),A(41,52,65),A(23,31,41)};
  var ch=new[]{A(58,70,86),A(42,52,67),A(28,36,49),A(15,20,30)};var nn=new[]{A(40,45,68),A(28,32,52),A(18,21,37),A(9,11,21)};
  var cs=new[]{
   new Cena{nome="sol",topo=A(24,92,168),meio=A(62,138,200),baixo=A(170,205,218),mont=dia,sol=A(1490,265),solF=1,luz=20,corN=A(255,255,255),corS=A(200,215,230)},
   new Cena{nome="solnuvem",topo=A(34,94,162),meio=A(74,138,190),baixo=A(172,200,212),mont=dia,sol=A(1490,265),solF=.85,luz=18,nuvem=.88,cobre=.50,claro=.16,corN=A(236,241,246),corS=A(148,172,196)},
   new Cena{nome="nublado",topo=A(74,90,108),meio=A(104,120,136),baixo=A(152,163,172),mont=cz,sol=A(1490,265),solF=0,luz=16,nuvem=.8,cobre=.34,claro=.34,corN=A(150,162,174),corS=A(84,98,114)},
   new Cena{nome="chuva",topo=A(42,54,72),meio=A(66,80,98),baixo=A(104,118,132),mont=ch,sol=A(1490,265),solF=0,luz=12,nuvem=.85,cobre=.32,claro=.34,corN=A(98,111,128),corS=A(46,57,74),chuva=.34},
   new Cena{nome="noitechuva",topo=A(12,16,34),meio=A(28,33,58),baixo=A(62,64,92),mont=nn,sol=A(1490,265),solF=0,luz=8,nuvem=.8,cobre=.34,claro=.34,corN=A(56,62,90),corS=A(20,24,44),chuva=.20},
   new Cena{nome="noitenublada",topo=A(12,16,34),meio=A(30,34,60),baixo=A(74,68,96),mont=nn,sol=A(1490,265),solF=0,luz=8,nuvem=.8,cobre=.36,claro=.34,corN=A(62,66,96),corS=A(20,24,44)}};
  foreach(var c in cs)Make(c,dir+"\\fundo-"+c.nome+".jpg");}
}
'@
[Fundo]::Tudo("$PSScriptRoot\..\app\icons")

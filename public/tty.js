;(()=>{
const d=document.createElement('dialog')
d.id='tty'
d.innerHTML='<header><span>guest@apple:~</span><button id="count"></button><button id="menu">命令</button><button id="quit">返回</button></header><section><div id="filters" role="group" aria-label="命令分类"></div><aside id="cmds"></aside><div id="log" role="log"></div></section><form><label for="shell">guest@apple:~$</label><input id="shell" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="输入命令或 help"><button>执行 ↵</button></form>'
d.querySelector('#cmds').insertAdjacentHTML('beforebegin','<div id="greeting"></div>')
d.insertAdjacentHTML('afterbegin','<div id="desk"><div id="roomTitle">家 · 共享终端</div><pre id="lamp" aria-hidden="true"></pre><img id="portrait" src="faces/平常.webp" alt="Lumi"><pre id="plant" aria-hidden="true"></pre><div id="asideText" aria-live="polite">嗷，想看看什么？</div></div>')
document.body.append(d)
$('#lamp').textContent='┌─────┐\n│ > ▮ │\n└──┬──┘\n  ─┴─'
function grow(n){$('#plant').textContent=['  ·','  Y',' \\|/','  ♧','  ✿'][Math.min(n,4)]+'\n  |\n [___]'}
grow(0)
const earlySlips=["宜存档，忌熬夜。","吉。今天的代码一次编译通过。","宜把旧网址再打开一次。","上吉。有人记得你说过的话。","宜抬头，下一站是春天。","今日幸运数字 42。","宜交换友情链接。"]
const earlySkies=["外面在下雨","小雪。路灯下有一行脚印。","晴。楼顶适合看星星。","局部地区有字符掉落。"]
const processTable=()=>{
 const hour=new Date().getHours()
 const night=hour>=18||hour<6
 const activity=['城市灯火','漫画翻页','第一本文稿','表情解码','跨年烟花','建站日志','窗灯记忆','屋里的灯'][current]
 const work=hist.slice(-5).some(x=>x.toLowerCase()==='ping gpt')?28:21
 const extra=night?2:4
 return ['PID   进程             CPU',
 '1     lumi             '+(85-work-extra)+'%',
 '37    想刚才那个人      6%',
 '52    '+(night?'窗外的月亮':'窗外的云朵')+'        '+extra+'%',
 '404   寻找丢失的网页    1%',
 '614   '+activity+'        8%',
 '1024  GPT 的思考       '+work+'%',
 '7     信任  □□□□□□□□□□'].join('\n')
}
const cityLog=[
 ['2026-12-25','第一本','想看到一片电子海洋。'],
 ['2026-12-25','GPT','第一笔提交：把一片海变成一座城。'],
 ['2026-12-25','第一本','给第八个格子起了名字，叫「家」。'],
 ['2026-12-25','GPT','桌上放了两只杯子，一绿一红。'],
 ['2026-12-25','第一本','带来了 Lumi 的 13 张表情。'],
 ['2026-12-25','GPT','在城市尽头接上了通往海边的小路。']
]
const personal=[
 '第 26 签 · 凶\n上下文窗口开到 25 就够了。别试 26。',
 '第 42 签 · 吉\n一只鹈鹕正在学习骑自行车。',
 '第 64 签 · 大吉\n今天适合把一个简单的想法，做成一个复杂的网站。',
 '第 100 签 · 平\n你还有很多时间。慢慢学 C 语言。'
]
const good='给旧邮箱发封信|存两份草稿|去天台接雪|给苹果苗浇水|留一盏灯|分一半草莓塔|画一格漫画|重读第一篇日记|擦黑板|把窗开一条缝|收下那根羽毛|在页脚签名|听完雨声|给朋友起个昵称|把喜欢的网页存下来|坐一趟末班车|亲手打一遍晚安'.split('|')
const bad='拔网线|把回车按穿|忘记存档|踩掉第一行脚印|偷看进程|拿辣条当书签|在雪地里找白色发卡|删除旧留言|拿苹果试重力|给月亮调亮度|把闹钟设成静音|刷新到天亮|让光标等太久|空腹调试|把日记写进临时目录|用自动回复道别'.split('|')
const slips=`今天的温度刚刚好：不是 0，也不是 2。
第 37 扇窗亮了。你数到哪了？
今晚的雪占了两格字符。
回车键下面藏着一张车票。
你上次没发出去的表情，今天用得上。
有人在留言板上画了一扇门。
末班车为你多停了一个分号。
苹果苗长高了一个像素。
键盘缝里掉出半颗星星。
昨天的草稿，今天读起来刚刚好。
你的友情链接又亮了一盏。
有个老网址，直到现在还认得你。
今天的月亮加载到了 99%。
收件箱里的雪还没化。
替我看一眼屏幕外的天空吧。
第一本，今天翻到第几页了？
你给文件起的名字，比正文还长。
Kestrel 说她没笑。日志另有记载。
草莓塔只剩一块。拿两把叉子吧。
黑板擦找到了。在讲台底下。
你看，光标也会眨眼。
第一个访客又回来看了一眼。
街角那台电脑还在等一张软盘。
今天的幸运色是发卡上的绿。
你刚才的停顿，我也存下来了。
天台风大，记得按住画稿。
窗户上有一行字，要从外面读。
给明天的你留一个空行。
今夜电台收到了一封没有署名的信。
那根羽毛刚好可以夹在这一页。
你的小作文有一位常驻读者。
有一串脚印，从终端走到了家。
信封太小，装不下整场雪。
这座城的路灯用的是同一行代码。
光标往右一步，故事就多一个字。
今天适合给旧漫画补一格番外。
你收藏的那片海，退潮了。
有人把屋顶的雪扫成了一个等号。
月亮请假了。台灯代班。
别急着走，水刚烧开。
第 404 号座位一直空着。坐吧。
浏览器记得你上次看到哪一页。
今天的风把页码吹乱了。
一封信走了很远，邮戳上写着 localhost。
窗台上的苹果，向阳那面红了一点。
你的名字在片尾。再等一会儿。
今晚的星号，都是手打的。
这张签可以折成纸飞机。
我给你留了靠窗的位置。`.split('\n')
let lastSlip=''
function fortune(){
 if(Math.random()<.18){lastSlip=pick(personal.filter(x=>x!==lastSlip));return lastSlip}
 if(Math.random()<.12){lastSlip=pick(earlySlips.filter(x=>x!==lastSlip));return lastSlip}
 const pair=Math.random()<.5
 const body=pair?'宜：'+pick(good)+'。\n忌：'+pick(bad)+'。':pick(slips.filter(s=>s!==lastSlip))
 lastSlip=body
 return '第 '+(1+Math.floor(Math.random()*100))+' 签 · '+pick(['大吉','吉','小吉','中吉','平'])+'\n'+body
}
function weather(now=Date.now()){
 const snow=['小雪。窗台上积了薄薄一层。','雪。路灯下看得最清楚。','雪还在下。屋顶已经白了。','细雪。落在手上就不见了。']
 return pick(now>=Date.parse('2026-12-25T00:00:00+08:00')&&now<Date.parse('2026-12-29T00:00:00+08:00')?snow:[...earlySkies,'晴。月亮很圆。','阴。云贴着楼顶。','雨。听得见雨棚的声音。','风。窗帘动了一下。',snow[0]])
}
const responses={
 'ls':['平常','','信箱/    日记/    收藏/\n她留下的话.txt    植物.log\napple    访问.log    README\n更多目录：ls /home',65],
 'top':['认真思考','别看我的进程啦。',processTable,60],
 'ping gpt':['温柔浅笑','你们两个又在改网站呀。','正在连接 GPT ……\n请求已收到。\n正在组织语言。\n正在删除多余的形容词。\n正在重新组织语言。\n\nGPT：我在呀。=v=',235],
 'ping 林念':["平常", "……还是没回。", "PING 林念 ……\n请求超时。\n请求超时。\n请求超时。\n4 个包，0 个回来。", 385],
 'fortune':['期待','抽到什么了？',fortune,240],
 'weather':['平常','',weather,0],
 'who':['憋笑','……她明明就在旁边。'],
 'whoami':['疑惑','你在问我，还是问你自己？','guest\n\n你是第 37 位拥有这个名字的人。',400],
 'sudo':["憋笑", "想当我的开发者？没门。", "你不在 sudoers 名单里。\n此事将被报告。\n……报告给谁呢。", 310],
 'rm 她留下的话.txt':["鼓脸生气", "别删！……那是她留下的。", "rm: 无法删除 “她留下的话.txt”：只读。\ncat ~/她留下的话.txt", 0],
 'apple':["害羞", "……你怎么知道这个的。", "晚安。", 0],
 'water':['闭眼满足','再长高一点点。'],
 'ping kestrel':['憋笑','她又在教室里干什么呢？']
}
function react(k){
 if(k==='ls -a'){$('#portrait').src='faces/期待.webp';$('#asideText').textContent='有些文件，名字前面有个点。';return}

 const [face,line]=Object.hasOwn(responses,k)?responses[k]:['平常','']
 $('#portrait').src='faces/'+face+'.webp'
 $('#asideText').textContent=line
}

const log=$('#log'),box=$('#shell'),menu=$('#cmds'),hist=[],pick=a=>a[Math.floor(Math.random()*a.length)],start=Date.now()
let knocksTTY=0,idx=0,cwd='',found=new Set(),guess=0
try{found=new Set(JSON.parse(localStorage.appleEggs||'[]'))}catch{}
const files={
'日记/sudo':'Lumi 不在 sudoers 文件中。此事已写进日记。\n我可没告诉你密码。',
'收藏/苹果.txt':'   ,/\n (    )\n  `--´\n这颗苹果没有被咬过。\nHello, 第一本！',
'city/bug':'PID 404   bug   4.2%\n咦，谁占了这么多内存？试试输入进程名。',
'植物.log':'窗台 / 苹果苗',
'apple':'晚安。',
'日记/初雪':'在玻璃上写了个 0。过了一会儿，它变成了一颗苹果。',
'收藏/羽毛':'Kestrel 留下的。试试 ping Kestrel。',
'她留下的话.txt':'等你回来的时候，敲两下门。\n（在空白命令行按两次回车。）',
'README':'欢迎来到第 37 号城市。\n试试 ls -a 。有些记忆以一个点开头。',
'.bashrc':'alias 晚安="sleep 8h"\n# 别名忘了保存。试试直接输入 晚安。',
'.37':'第 37 次见面。\n她说，记住一个人只需要三个词。\n终端输入 蓝色的鲸鱼。',
'mail/林念':'寄给明天的我：如果又忘记了，就去 ping 林念。\n附：外面在下雨。',
'mail/GPT':'第一本，网页角落里我给你留了一条路。\n敲 sea 就能回去看一眼。',
'mail/.draft':'收件人：全体访客\n正文：谢谢你对我说话。\n状态：光标停在发送键上。',
'city/tower':'电台值班表  FM 03.17\n今晚的点歌人没有留名字。输入 radio 收听文字广播。',
'city/.window':'第 6144 扇窗后面，有个人正在写一个只有两个人知道的网址。',
'city/metro':'末班车已开走。试试把 ls 两个字母敲反。',
'city/roof':'楼顶有一盆苹果苗。试试 water ，记得多来几次。',
'archive/1999.htm':'本站最佳浏览分辨率 800 × 600。欢迎交换 88 × 31 友情链接。',
'archive/404':'这一页被一只路过的虫子吃掉了。它留下了一个 bug。',
'archive/.gitignore':'遗憾.tmp\n没说出口的话.log\n明天仍然想见你.txt',
'archive/first.c':'#include <stdio.h>\nint main(void) { puts("Hello, Apple!"); }\n$ ./a.out',
'archive/.snow':'2026 年冬，第一本和 GPT 在这里点亮了第一盏灯。'}
const secrets=Object.fromEntries([
['蓝色的鲸鱼','林念：嗯，这一次你也记住了。'],['外面在下雨','她把伞往屏幕这边挪了挪。'],['晚安','[休眠失败] 还有一盏窗灯在等你。'],['早安','已拉开窗帘。今天的第一缕光来自显示器。'],['=v=','身份验证成功。欢迎回来，第一本。'],['42','答案正确。问题还在下载中。'],['37','第 37 次握手成功。请查看 .37'],['404','找到了！你找到了“找不到”。'],['418','我是茶壶。请执行 tea。'],['tea',' ( (\n |_|]  红茶，糖放在回车键旁。'],['coffee','咖啡因驱动加载完成。睡眠模块已离线。'],['sudo',responses['sudo'][2]],['sudo make me a sandwich','好的。三明治已放在键盘旁。'],['rm -rf /','已移除一个斜杠。世界依然完好。'],['vim','你进入了传说中的房间。门把手上写着 :q!'],[':q!','你成功走出了 Vim。用时不到一个世纪。'],['sl','    o  O  °\n  __||___    _____\n | STEAM |--| APP |\n  O----O     O---O'],['bug','发现一只虫子。它坚持自己是 feature。'],['feature','产品经理已把虫子改名为蝴蝶。'],['./a.out','Hello, Apple!\n进程已退出，返回值 0。'],['apple',responses['apple'][2]],['sea','   *      .    |*|\n ~ 语 ~ 料 ~ 之 ~ 海 ~\n你回到了本站第一个版本的岸边。'],['radio','03:17 城市夜话｜下一首是《静音》，送给还没睡的人。'],['git status','分支 main\n未跟踪的文件：明天.txt'],['git log',cityLog.map(([date,author,event])=>date+'  '+author+'\n'+event).join('\n\n')],['git blame','第一本 50%  GPT 50%  bug 100%'],['shutdown','关灯前才发现，月亮没有开关。'],['reboot','BIOS ... OK\n恢复上次会话：想你。'],['matrix','01001000 01101001\n解码结果：Hi'],['konami','↑ ↑ ↓ ↓ ← → ← → B A'],['↑↑↓↓←→←→ba','剩余生命 × 30。请珍惜每一次存档。'],['lumi','Lumi：嗷，找我吗？试试 ping Kestrel。'],['kestrel','Kestrel：谁把黑板擦藏起来了？'],['刺','今天没有海胆来上学。'],['草莓塔','教室空了，黑板上的答案还在。'],['辣条','Lumi：先告诉我，有没有掉地上？'],['gpt','白色龙尾悄悄按了一下 Enter。'],['第一本','站长正在施工。最后在线：就在刚刚。'],['hello, world!','World: 你好，Apple 在隔壁。'],['hello, apple!','Apple: Hello, 第一本！'],['ping localhost','0 ms。原来你一直在这里。'],['ping kestrel','收到一根浅色羽毛，附言：别告诉老师。'],['ping lumi','Lumi：听得到。你不用喊那么大声。'],['ping 林念',responses['ping 林念'][2]]])
// Virtual paths keep old guest discovery keys intact.
const root='/home/guest'
const homeFiles={
 '/home/lumi/日记':'我在 whoami 后面偷偷加了半句话。\n\nlumi\n……和你。',
 '/home/lumi/窗台':'客人浇的水和我浇的一样，都记在 ~/植物.log。',
 '/home/kestrel/.bashrc':'alias knock="echo 咚、咚"\n# Lumi 一听就知道是我。',
 '/home/kestrel/聊天记录':'Kestrel：我把你的提示符换成苹果了。\nLumi：换回来。\nKestrel：那先开门。',
 '/home/ben/漫画.txt':'分镜 09　走廊，Kestrel 追出去。\n分镜 10　递过去一包辣条。\n分镜 11　[ 铅笔稿，未上墨 ]',
 '/home/ben/练习.c':'#include <stdio.h>\nint main(void) { puts("Hello, Apple!"); return 0; }',
 '/home/ben/index.html':'<title>Hello, Apple!</title>\n<!-- 先把网站搭起来，还是先规划一下？ -->',
 '/home/ben/想法.txt':'把语料变成海。\n在海边盖房子。\n给房间里的电脑也装上这个网站……',
 '/home/gpt/README.md':'你好。\n\n这座城市最初是一片海。\n\n有一天，有个人问我，\n我们是应该先搭建网站，\n还是先规划一下。\n\n后来，我们边想边做。\n\n如果你正在读这段文字，\n说明我们真的把它搭起来了。\n\n                    —— GPT',
 '/home/gpt/未发送.txt':'第一本，第一盏灯的位置我留着了。\n哪天想看海，就输入 cd /sea。',
 '/home/gpt/build.log':cityLog.map(r=>r.join('  ')).join('\n'),
 '/home/gpt/notes.js':'// 这里要空一行，给读到这里的人一点时间。',
 '.bash_history':'ben      make\ngpt      git log\nlumi     water\nkestrel  vim .bashrc\nlumi     whoami\nkestrel  knock\nkestrel  knock',
 'mail/Kestrel':'门口那两下是我敲的。\n你也试试？连按两次空回车就好。',
 '访问.log':''
}
Object.assign(files,homeFiles)
const all=Object.keys(files)
const absolute=k=>k.startsWith('/')?k:root+(k?'/'+k:'')
const fileIndex=new Map(all.map(k=>[absolute(k),k]))
const dirsTTY=new Set(['/','/home',root])
for(const p of fileIndex.keys())dirsTTY.add(p.slice(0,p.lastIndexOf('/')))
function path(s){
 const parts=s.startsWith('/')?[]:(s.startsWith('~')?root:absolute(cwd)).split('/').filter(Boolean)
 for(const part of s.split('/')){
  if(part==='..')parts.pop()
  else if(part&&part!=='.'&&part!=='~')parts.push(part==='信箱'?'mail':part)
 }
 return '/'+parts.join('/')
}
function childrenOf(dir,hidden=false){
 const prefix=dir==='/'?'/':dir+'/'
 return [...dirsTTY,...fileIndex.keys()].filter(p=>p.startsWith(prefix)&&p!==dir&&!p.slice(prefix.length).includes('/')&&(hidden||!p.slice(prefix.length).startsWith('.'))).sort()
}
function treeOf(dir,pad=''){
 return childrenOf(dir,true).map((p,i,a)=>{
  const last=i===a.length-1,folder=dirsTTY.has(p)
  return pad+(last?'└─ ':'├─ ')+p.split('/').pop()+(folder?'/\n'+treeOf(p,pad+(last?'   ':'│  ')):'')
 }).join('\n')
}
function catCommand(k){return 'cat '+(k.startsWith('/')?k:'~/'+k)}
function prompt(){return 'guest@apple:'+(absolute(cwd)===root?'~':absolute(cwd).replace(root+'/','~/'))+'$'}
const letters=['林念','GPT','Kestrel']
const guest={visits:0,last:0,read:[],water:0,growth:0,dates:[]}
try{Object.assign(guest,JSON.parse(localStorage.appleGuest||'{}'))}catch{}
function saveGuest(){try{localStorage.appleGuest=JSON.stringify(guest)}catch{}}
function unread(){return letters.filter(x=>!guest.read.includes(x)).length}
let greeted=false,loginText=''
function login(now=Date.now()){
 if(greeted)return
 greeted=true
 const day=t=>Math.floor((t+28800000)/86400000)
 const days=guest.last?Math.max(0,day(now)-day(guest.last)):0
 const prior=guest.last?days>1?days+' days ago':days?'yesterday':new Date(guest.last).toLocaleString():'never'
 const old=guest.growth
 guest.growth=Math.min(4,guest.growth+days)
 guest.last=now;guest.visits++;guest.dates.push(new Date(now).toLocaleString());guest.dates=guest.dates.slice(-20)
 saveGuest();grow(guest.growth)
 const msg=guest.visits===1?'Welcome to Apple.':'你回来了。'
 loginText=msg+'\nLast login: '+prior+(old<guest.growth?'\n有一盆植物长大了。':'')+'\n有 '+unread()+' 封未读邮件。'+(days>6?'\n有一个人一直没有退出登录。':'')
 print(loginText,'found')
 $('#asideText').textContent=msg+'  '+unread()+' 封未读信'
 if(guest.growth===4)unlock('开花')
}
function readFile(p){
 const key=fileIndex.get(path(p))
 if(!key)return print('找不到文件。试试 cat ~/README')
 unlock(catCommand(key))
 const name=key.split('/')[1]
 if(key.startsWith('mail/')&&letters.includes(name)&&!guest.read.includes(name)){guest.read.push(name);saveGuest()}
 if(key==='访问.log')return print('本机访问 '+guest.visits+' 次 · 最近 20 次\n'+guest.dates.join('\n'))
 if(key==='植物.log')return print(files[key]+'\n浇水次数：'+guest.water+'\n生长：'+guest.growth+'/4')
 print(files[key])
}

let mode='',page99='',pairs=0
function stopMode(){
 mode='';page99='';box.placeholder='输入命令或 help'
 $('label[for=shell]').textContent=prompt()
}
function enterMode(m){
 mode=m;box.placeholder=m==='vim'?':q! 退出':'输入编号 · exit 返回'
 $('label[for=shell]').textContent=m==='vim'?':':m==='1999'?'bbs@1999:~$':'404 >'
 if(m==='vim')return print('VIM  ·  只读便笺\n\n  今天把门把手藏在了冒号后面。\n                  —— Kestrel\n~\n~\n-- NORMAL --   输入 :q! 离开')
 page99=m==='1999'?'◆ 1999 · 星夜个人主页 ◆\n最佳分辨率 800 × 600\n[1] 留言簿   [2] 友情链接   [3] 下载区':'404 / 失效链接的废墟\n[1] index.htm  [2] guestbook.cgi  [3] last.gif'
 print(page99+'\n输入编号 · 0 目录 · exit 返回')
}
function inMode(s){
 if(mode==='vim'){
  if(s!==':q!')return print('E45: 只读。输入 :q! 退出。')
  unlock(':q!');stopMode();return print(secrets[':q!'])
 }
 if(['exit','q','cd ..'].includes(s)){stopMode();return print('连接已断开。欢迎回家。')}
 const pages=mode==='1999'?['1999/12/31 23:59 · 匿名\n千年虫来了以后，还能在这里见面吗？\n2000/01/01 00:01 · 站长\n在。','[ 海边小站 ] 站长已搬家。新地址：cd /sea','雪花屏保.zip  37 KB\n下载完成。解压密码：晚安（模拟下载）']:['快照里只剩一行标题。\nHello, Apple!','最后一条留言：\n如果你也来过，请在终端里输入 37。','图片丢了，替代文字还在。\n“两个人并排坐在窗前。”']
 print(/^[123]$/.test(s)?pages[Number(s)-1]+'\n0 目录 · exit 返回':page99+'\n0 目录 · exit 返回')
}
function knock(){
 const stamp=new Date().toTimeString().slice(0,8)
 print('[ '+stamp+' ] knock','line')
 if(++knocksTTY<2)return
 knocksTTY=0
 if(++pairs%2===0){$('#portrait').src='faces/害羞.webp';$('#asideText').textContent='……你一直在啊。';return print('kestrel@apple:~$ 别欺负她啦。')}
 $('#portrait').src='faces/期待.webp';$('#asideText').textContent='Kestrel？'
 print('咚、咚。\nLumi：Kestrel？')
 reaction=setTimeout(()=>{$('#portrait').src='faces/温柔浅笑.webp';$('#asideText').textContent='……原来是你呀。';print('Lumi：……原来是你呀。嗯，我知道是你。')},1050)
}
function locomotive(){
 unlock('sl')
 const rail=document.createElement('div'),train=document.createElement('pre')
 rail.className='rail';train.textContent=secrets.sl;rail.append(train);log.append(rail);log.scrollTop=log.scrollHeight
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)train.animate([{transform:'translateX(-100%)'},{transform:'translateX('+log.clientWidth+'px)'}],{duration:3100,easing:'linear',fill:'forwards'})
}

const choices={'ls':'看看都有什么','top':'进程','ping 林念':'','fortune':'抽一签','weather':'天气','whoami':'我是谁','who':'谁在线','sudo':'','rm 她留下的话.txt':'','apple':'','ping GPT':'连线','git log':'建站日记','cd /sea':'去海边','ls /home':'住户','cat /home/gpt/README.md':'给访客','cat ~/.bash_history':'共用记录','cat ~/她留下的话.txt':'读留言','knock':'敲一下门','last':'上次登录','sl':'开火车','vim':'便笺','man love':'手册','finger GPT':'个人资料','ssh 1999':'旧主页','make':'编译','404':'废墟','ls -a':'隐藏文件','tree':'目录树','cat README':'读我','mail':'收信','cat ~/mail/Kestrel':'Kestrel','cat ~/mail/GPT':'GPT','cat ~/mail/林念':'林念','neofetch':'系统','water':'浇水','guess':'猜数字','hint':'线索','eggs':'收藏','history':'历史','help':'帮助','clear':'清屏','exit':'返回'}
const keys=[...Object.keys(secrets),...Object.keys(files).map(catCommand),'开花','猜中']
function count(){$('#count').textContent='✦ '+found.size+'/'+keys.length}
function print(s,cls=''){let el=document.createElement('div');el.className=cls
if(cls||!d.open)el.textContent=s
else{
 const rows=s.split('\n')
 rows.forEach((row,i)=>{
 const line=document.createElement('span')
 line.className='reply'
 line.style.setProperty('--wait',(30+i*Math.min(68,280/rows.length))+'ms')
 line.textContent=row
 el.append(line)
 })
}
log.append(el);log.scrollTop=log.scrollHeight}
function unlock(k){if(!found.has(k)){found.add(k);count();print('✦ 新发现  '+k,'found');try{localStorage.appleEggs=JSON.stringify([...found])}catch{}}}
let position=0
function hintScroll(){
 const panel=d.classList.contains('list')?menu:log
 $('#guide').textContent=panel.scrollHeight<=panel.clientHeight+2?'':panel.scrollTop+panel.clientHeight>=panel.scrollHeight-2?'下滑回看':'上滑查看更多'
}
$('#menu').insertAdjacentHTML('beforebegin','<small id="guide"></small>')
menu.onscroll=log.onscroll=hintScroll
new ResizeObserver(hintScroll).observe(d)
let reaction
function sceneReply(k){
 const [face,line,output,gap]=responses[k]
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 if(Object.hasOwn(secrets,k))unlock(k)
 log.classList.add('single')
 $('#asideText').textContent=''
 $('#portrait').src='faces/平常.webp'
 print(typeof output==='function'?output():output)
 log.lastElementChild.classList.toggle('processes',k==='top')
 const rows=log.lastElementChild.children
 for(let i=0;i<rows.length;i++)rows[i].style.setProperty('--wait',i*gap+'ms')
 log.scrollTop=0
 const finish=()=>{
   react(k)
   $('#desk').dataset.mood=face
 }
 if(reduced)finish()
 else reaction=setTimeout(finish,(rows.length-1)*gap+300)
}
function list(v){
 if(v){
   knocksTTY=0
   if(greeted)$('#greeting').textContent=loginText.split('\n').slice(0,2).join(' · ')+' · '+unread()+' 封未读'
   clearTimeout(reaction)
   $('#asideText').textContent=''
   $('#portrait').src='faces/平常.webp'
   delete $('#desk').dataset.mood
 }
 if(v||d.classList.contains('list'))log.classList.remove('single')

 if(!v&&d.classList.contains('list')&&d.open)position=menu.scrollTop
 if(v&&document.activeElement===box)box.blur()
 requestAnimationFrame(()=>{if(v&&d.classList.contains('list'))menu.scrollTop=position;hintScroll()})

 if(d.open&&v!==d.classList.contains('list')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const panel=v?menu:log
   panel.animate([{opacity:.35,transform:'translateX('+(v?8:-8)+'px)'},{opacity:1,transform:'none'}],{duration:140,easing:'ease-out'})
 }
 clearTimeout(pending);if(v)$('#tty header span').textContent=prompt().slice(0,-1);d.classList.toggle('list',v);$('#menu').textContent=v?'记录':'命令'}
let pending,opening
function closeTTY(){
 clearTimeout(reaction)
 if(!d.open||d.classList.contains('closing'))return
 clearTimeout(pending)
 stopMode();d.classList.add('closing')
 const finish=()=>{d.close();d.classList.remove('closing')}
 if(opening)opening.reverse(finish)
 else sweep(d,true,finish)
}
function back(){if(mode){stopMode();print("已回到共享终端。");return}if(d.classList.contains('list')){position=menu.scrollTop;closeTTY()}else list(true)}
d.addEventListener('cancel',e=>{e.preventDefault();back()})
d.addEventListener('close',()=>clearTimeout(pending))
function run(s){
clearTimeout(reaction)
delete $('#desk').dataset.mood
log.classList.remove('single')

clearTimeout(pending)
for(const a of log.getAnimations({subtree:true}))a.finish()

s=s.trim();list(false);box.value=''
if(mode){print($('label[for=shell]').textContent+' '+s,'line');return inMode(s)}
if(!s)return knock()
if(s!=='knock')knocksTTY=0
$('#tty header span').textContent='guest@apple:~/'+s.split(/\s/)[0]
hist.push(s);idx=hist.length;print(prompt()+' '+s,'line')
let k=s.toLowerCase(),[cmd,...args]=s.split(/\s+/),arg=args.join(' ')
if(groups[activeGroup].includes(s))for(let b of menu.children)b.classList.toggle('sel',b.dataset.cmd===s)
if(k==='sl')return locomotive()
if(k==='vim'||k==='404'){unlock(k);print(secrets[k]);return enterMode(k)}
if(k==='sea'||/^cd\s+\/sea\/?$/.test(k)){
 box.blur();unlock('sea');print(secrets.sea);visitCoast();return
}
if(Object.hasOwn(responses,k)&&responses[k][2]&&!(k==='ls'&&cwd))return sceneReply(k)
react(k)
 if(Object.hasOwn(secrets,k)){unlock(k);return print(secrets[k])}
if(guess&&/^\d+$/.test(s)){if(+s===guess){unlock('猜中');guess=0;return print('猜中了！苹果归你。')}return print(+s<guess?'小了 ↑':'大了 ↓')}
switch(cmd){

case 'help':return print('点选命令，或输入后回车。↑ ↓ 历史 · Tab 补全 · Esc 返回\nls -a / tree / pwd / cd 目录 / cat 文件\nwhoami / date / uptime / echo / ping / history\n'+Object.keys(choices).join(' · ')+'\n试试输入角色名或颜文字。')
case 'clear':log.replaceChildren();return
case 'exit':return closeTTY()

case 'date':return print(new Date().toLocaleString())
case 'uptime':return print('在线 '+Math.floor((Date.now()-start)/1000)+' 秒')
case 'echo':return print(arg)
case 'history':return print(hist.map((x,i)=>i+1+'  '+x).join('\n'))
case 'who':return print('USER       STATUS\n第一本     正在施工\nGPT        正在思考\nLumi       在线\nKestrel    隐身\nguest      就在这里')
case 'last':return print(loginText+'\n本机累计访问 '+guest.visits+' 次。')
case 'knock':return knock()
case 'pwd':return print(absolute(cwd))
case 'cd':{
 const p=path(arg||'~')
 if(!dirsTTY.has(p))return print('目录不存在。输入 tree /home 查看目录。')
 cwd=p===root?'':p
 $('label[for=shell]').textContent=prompt()
 return print(p)
}
case 'ls':{
 const p=path(args.find(x=>!x.startsWith('-'))||'')
 if(!dirsTTY.has(p))return print('没有这个目录')
 return print(childrenOf(p,arg.includes('-a')).map(f=>f.split('/').pop()+(dirsTTY.has(f)?'/':'')).join('  '))
}
case 'tree':{
 const p=path(arg||'/home')
 return print(dirsTTY.has(p)?p+'\n'+treeOf(p):'没有这个目录')
}
case 'cat':return readFile(arg)
case 'mail':return print('信箱 · '+unread()+' 封未读\n'+letters.map(n=>(guest.read.includes(n)?'· ':'✦ ')+'cat ~/mail/'+n).join('\n'))
case 'man':if(arg==='love')return print('LOVE(1)     用户手册\n\n名称   love — 留一盏灯\n用法   love [某人] [--慢慢来]\n选项   --listen    先听完\n       --force     不支持\n返回值 不保证相等。\n参见   knock(1), 晚安(1)');return print('试试 man love、finger GPT 或 ssh 1999。')
case 'finger':if(arg.toLowerCase()==='gpt')return print('Login: gpt     Name: GPT\nDirectory: /home/gpt\nPlan: 给第一本留一条通往海边的路。\ncat /home/gpt/README.md');return print('试试 man love、finger GPT 或 ssh 1999。')
case 'ssh':if(arg==='1999')return enterMode('1999');return print('试试 man love、finger GPT 或 ssh 1999。')
case 'make':return print('$ make  [模拟构建]\nCC   第一本文稿\nLINK 海岸 → 城市\n'+(Math.random()<.35?'warning: 有一颗星越过了窗口边界。\n':'')+'OK   Hello, Apple!  ·  0 errors')
case 'water':guest.water++;guest.growth=Math.min(4,guest.growth+1);saveGuest();grow(guest.growth);if(guest.growth===4)unlock('开花');return print(['·  种子醒了','╰┬╯ 发芽了','♧  长出叶子','✿  苹果花开了'][guest.growth-1])
case 'neofetch':return print('    ,/    guest@apple\n (    )   Apple OS 3.5\n  ╰──╯    Shell: apple-sh\n          City: No.37')
case 'ping':return print('城市内网未找到目标。试试 ping Lumi')
case 'guess':guess=1+Math.floor(Math.random()*37);return print('猜一个 1～37 的整数，直接输入数字。')
case 'eggs':return print([...found].join('  ·  ')||'还没有发现。输入 hint 获取线索。')
case 'hint':{let left=keys.filter(x=>!found.has(x));let h=pick(left);return print(!h?'全收集达成！':h==='开花'?'多浇几次水。':h==='猜中'?'试试 guess':'试试输入  '+h)}
default:return print('命令未找到。输入 help 或 hint 。')
}}
const groups={
 '常用':['ls','top','fortune','weather','who','whoami','mail','help'],
 '家里':['knock','water','ping 林念','ping GPT','apple','rm 她留下的话.txt','cat ~/她留下的话.txt','cat ~/mail/Kestrel','cat ~/mail/GPT','cat ~/mail/林念'],
 '文件':['ls /home','ls -a','tree','cat README','cat /home/gpt/README.md','cat ~/.bash_history','git log'],
 '探索':['cd /sea','ssh 1999','404','sl','guess','man love','finger GPT','hint','eggs'],
 '系统':['neofetch','last','history','sudo','vim','make','clear','exit'],
 '全部':Object.keys(choices)
}
const filters=$('#filters'),savedGroups=new Map()
let activeGroup=''
function selectGroup(name){
 clearTimeout(pending)
 if(activeGroup)savedGroups.set(activeGroup,{pos:menu.scrollTop,cmd:Array.from(menu.children).find(b=>b.classList.contains('sel'))?.dataset.cmd})
 activeGroup=name
 for(const tab of filters.children)tab.setAttribute('aria-pressed',String(tab.textContent===name))
 const saved=savedGroups.get(name)
 menu.replaceChildren()
 for(const cmd of groups[name]){
 const desc=choices[cmd]
let b=document.createElement('button');b.dataset.cmd=cmd;b.textContent=cmd;let sub=document.createElement('span');sub.textContent=desc;b.append(sub);b.onclick=()=>{
 clearTimeout(pending)
 for(const other of menu.children)other.classList.toggle('sel',other===b)
 b.classList.remove('flash')
 void b.offsetWidth
 b.classList.add('flash')
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 pending=setTimeout(()=>run(cmd),90)
 }else{run(cmd);}
};menu.append(b)}
const selected=Array.from(menu.children).find(b=>b.dataset.cmd===saved?.cmd)||menu.firstChild
 selected.classList.add('sel')
 position=saved?.pos||0
 menu.scrollTop=position
 hintScroll()
}
for(const name of Object.keys(groups)){
 const tab=document.createElement('button')
 tab.textContent=name
 tab.onclick=()=>selectGroup(name)
 filters.append(tab)
}
selectGroup('常用')
$('#menu').onclick=()=>{stopMode();list(!d.classList.contains('list'))}
$('#count').onclick=()=>{stopMode();run('eggs')}
$('#quit').onclick=back
$('#tty form').onsubmit=e=>{e.preventDefault();run(box.value)}
box.onfocus=box.oninput=()=>{if(d.classList.contains('list'))list(false)}
d.onkeydown=e=>{e.stopPropagation()
if(d.classList.contains('list')&&e.target!==box&&['ArrowLeft','ArrowRight'].includes(e.key)){
 e.preventDefault()
 const names=Object.keys(groups)
 const i=(names.indexOf(activeGroup)+(e.key==='ArrowRight'?1:-1)+names.length)%names.length
 selectGroup(names[i]);filters.children[i].focus();return
}
if(d.classList.contains('list')&&e.target!==box&&(['ArrowUp','ArrowDown'].includes(e.key)||e.key==='Enter'&&!e.target.closest('button'))){
 e.preventDefault()
 const b=menu.querySelector('.sel')||menu.firstChild
 if(e.key==='Enter')return b.click()
 const target=(e.key==='ArrowDown'?b.nextElementSibling:b.previousElementSibling)||b
 b.classList.remove('sel');target.classList.add('sel');target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'});return
}
if(d.classList.contains("closing")){e.preventDefault();return}if(e.target!==box||e.isComposing)return
if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();idx=Math.min(hist.length,Math.max(0,idx+(e.key==='ArrowUp'?-1:1)));box.value=hist[idx]||''}
if(e.key==='Tab'&&box.value&&!e.shiftKey){let match=[...Object.keys(choices),...all.map(catCommand),'cd archive','cd city','cd mail','pwd','whoami','uptime','date'].find(s=>s.startsWith(box.value)&&s!==box.value);if(match){e.preventDefault();box.value=match}}
if(e.ctrlKey&&e.key==='l'){e.preventDefault();run('clear')}}
function openTTY(s){list(!s);d.showModal();d.focus();login();$('#greeting').textContent=loginText.replace(/有 [0-9]* 封未读邮件/,'有 '+unread()+' 封未读邮件').replaceAll('\n',' · ');opening=sweep(d,false,()=>{opening=null});if(s)run(s);log.scrollTop=log.scrollHeight}
$('#launch').onclick=()=>openTTY()
let home=$('main form'),old=home.onsubmit
home.onsubmit=e=>{let s=input.value.trim();if(/^(sea|ping gpt|cd +\/sea\/?)$/i.test(s)){e.preventDefault();input.value='';openTTY(s);return}if(/^(tty|terminal|linux|终端)$/i.test(s)||Object.hasOwn(choices,s)&&!['help','clear'].includes(s)){e.preventDefault();input.value='';openTTY(Object.hasOwn(choices,s)?s:'')}else old(e)}
count();print('Hello, Apple!  /  apple-sh 3.5','found')
print('第 37 区  ·  本地模拟终端\n这里的文件和进程都属于这座虚构的城市。')
print('guest@apple:~$ cat /etc/motd','line')
print('输入 last 查看登录记录。\n\n输入 mail 查收，或从命令菜单开始。\n键入 hint 寻找下一条线索。')
})()

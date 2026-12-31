/* build83 pinyin lip-sync: whole-sentence viseme timeline computed up
   front from pinyin (onset/vowel/coda), mouth pre-shapes 0.12s before
   the sound, bilabial b/p/m truly close the lips, and idle keeps the
   character alive with micro lip parts and a slow breathing sway.
   Mouth-only overlay of the matching open-mouth frame; aperture/width
   are shaped by adjusting the clip band, never swapping whole images. */
(() => {
  'use strict';
  const NY_CLIP = {
    'load-ny1': [13.5, 50.5, 82.5, 41.5], 'load-ny2': [16.0, 48.5, 79.0, 44.0],
    'load-ny3': [16.1, 48.5, 78.9, 44.0], 'zuo-ny1': [10.4, 41.5, 84.7, 51.0],
    'zuo-ny2': [10.6, 53.0, 84.5, 39.0], 'zuo-ny3': [10.4, 52.5, 84.7, 39.5],
    'lin-ny1': [14.4, 43.0, 80.1, 50.0], 'lin-ny2': [16.6, 51.5, 77.9, 41.0],
    'lin-ny3': [14.4, 50.5, 80.1, 41.5]
  };
  const HI_CLIP = {
    load: [16.0, 45.5, 82.0, 46.5], zuo: [15.5, 48.5, 82.5, 43.5],
    lin: [15.8, 46.0, 82.2, 46.0], zj: [15.5, 48.5, 82.5, 43.5], lc: [15.8, 46.0, 82.2, 46.0]
  };
  const LOW_CLIP = {
    load: [20.0, 43.0, 74.0, 45.0], zj: [18.0, 43.0, 76.0, 45.0], lc: [15.0, 42.0, 79.0, 44.0]
  };
  const LEAD_MS = 120; // mouth leads the voice by 0.12s

  /* Pinyin viseme table for 6763 common hanzi (GB2312 set), generated
     offline: three code letters per char = onset / vowel / coda.
     Onset C=b p m (lips close) F=f S=z c s (teeth slit) J=j q x (wide)
     R=zh ch sh r (rounded) T=d t n l G=g k h 0=zero/y/w.
     Vowel A=open O/U/V=round E/I=wide. Coda N=n/ng taper, G=glide. */
  const PY_CHARS = '啊阿埃挨哎唉哀皑癌蔼矮艾碍爱隘鞍氨安俺按暗岸胺案肮昂盎凹敖熬翱袄傲奥懊澳芭捌扒叭吧笆八疤巴拔跋靶把耙坝霸罢爸白柏百摆佰败拜稗斑班搬扳般颁板版扮拌伴瓣半办绊邦帮梆榜膀绑棒磅蚌镑傍谤苞胞包褒剥薄雹保堡饱宝抱报暴豹鲍爆杯碑悲卑北辈背贝钡倍狈备惫焙被奔苯本笨崩绷甭泵蹦迸逼鼻比鄙笔彼碧蓖蔽毕毙毖币庇痹闭敝弊必辟壁臂避陛鞭边编贬扁便变卞辨辩辫遍标彪膘表鳖憋别瘪彬斌濒滨宾摈兵冰柄丙秉饼炳病并玻菠播拨钵波博勃搏铂箔伯帛舶脖膊渤泊驳捕卜哺补埠不布步簿部怖擦猜裁材才财睬踩采彩菜蔡餐参蚕残惭惨灿苍舱仓沧藏操糙槽曹草厕策侧册测层蹭插叉茬茶查碴搽察岔差诧拆柴豺搀掺蝉馋谗缠铲产阐颤昌猖场尝常长偿肠厂敞畅唱倡超抄钞朝嘲潮巢吵炒车扯撤掣彻澈郴臣辰尘晨忱沉陈趁衬撑称城橙成呈乘程惩澄诚承逞骋秤吃痴持匙池迟弛驰耻齿侈尺赤翅斥炽充冲虫崇宠抽酬畴踌稠愁筹仇绸瞅丑臭初出橱厨躇锄雏滁除楚础储矗搐触处揣川穿椽传船喘串疮窗幢床闯创吹炊捶锤垂春椿醇唇淳纯蠢戳绰疵茨磁雌辞慈瓷词此刺赐次聪葱囱匆从丛凑粗醋簇促蹿篡窜摧崔催脆瘁粹淬翠村存寸磋撮搓措挫错搭达答瘩打大呆歹傣戴带殆代贷袋待逮怠耽担丹单郸掸胆旦氮但惮淡诞弹蛋当挡党荡档刀捣蹈倒岛祷导到稻悼道盗德得的蹬灯登等瞪凳邓堤低滴迪敌笛狄涤翟嫡抵底地蒂第帝弟递缔颠掂滇碘点典靛垫电佃甸店惦奠淀殿碉叼雕凋刁掉吊钓调跌爹碟蝶迭谍叠丁盯叮钉顶鼎锭定订丢东冬董懂动栋侗恫冻洞兜抖斗陡豆逗痘都督毒犊独读堵睹赌杜镀肚度渡妒端短锻段断缎堆兑队对墩吨蹲敦顿囤钝盾遁掇哆多夺垛躲朵跺舵剁惰堕蛾峨鹅俄额讹娥恶厄扼遏鄂饿恩而儿耳尔饵洱二贰发罚筏伐乏阀法珐藩帆番翻樊矾钒繁凡烦反返范贩犯饭泛坊芳方肪房防妨仿访纺放菲非啡飞肥匪诽吠肺废沸费芬酚吩氛分纷坟焚汾粉奋份忿愤粪丰封枫蜂峰锋风疯烽逢冯缝讽奉凤佛否夫敷肤孵扶拂辐幅氟符伏俘服浮涪福袱弗甫抚辅俯釜斧脯腑府腐赴副覆赋复傅付阜父腹负富讣附妇缚咐噶嘎该改概钙盖溉干甘杆柑竿肝赶感秆敢赣冈刚钢缸肛纲岗港杠篙皋高膏羔糕搞镐稿告哥歌搁戈鸽胳疙割革葛格蛤阁隔铬个各给根跟耕更庚羹埂耿梗工攻功恭龚供躬公宫弓巩汞拱贡共钩勾沟苟狗垢构购够辜菇咕箍估沽孤姑鼓古蛊骨谷股故顾固雇刮瓜剐寡挂褂乖拐怪棺关官冠观管馆罐惯灌贯光广逛瑰规圭硅归龟闺轨鬼诡癸桂柜跪贵刽辊滚棍锅郭国果裹过哈骸孩海氦亥害骇酣憨邯韩含涵寒函喊罕翰撼捍旱憾悍焊汗汉夯杭航壕嚎豪毫郝好耗号浩呵喝荷菏核禾和何合盒貉阂河涸赫褐鹤贺嘿黑痕很狠恨哼亨横衡恒轰哄烘虹鸿洪宏弘红喉侯猴吼厚候后呼乎忽瑚壶葫胡蝴狐糊湖弧虎唬护互沪户花哗华猾滑画划化话槐徊怀淮坏欢环桓还缓换患唤痪豢焕涣宦幻荒慌黄磺蝗簧皇凰惶煌晃幌恍谎灰挥辉徽恢蛔回毁悔慧卉惠晦贿秽会烩汇讳诲绘荤昏婚魂浑混豁活伙火获或惑霍货祸击圾基机畸稽积箕肌饥迹激讥鸡姬绩缉吉极棘辑籍集及急疾汲即嫉级挤几脊己蓟技冀季伎祭剂悸济寄寂计记既忌际妓继纪嘉枷夹佳家加荚颊贾甲钾假稼价架驾嫁歼监坚尖笺间煎兼肩艰奸缄茧检柬碱硷拣捡简俭剪减荐槛鉴践贱见键箭件健舰剑饯渐溅涧建僵姜将浆江疆蒋桨奖讲匠酱降蕉椒礁焦胶交郊浇骄娇嚼搅铰矫侥脚狡角饺缴绞剿教酵轿较叫窖揭接皆秸街阶截劫节桔杰捷睫竭洁结解姐戒藉芥界借介疥诫届巾筋斤金今津襟紧锦仅谨进靳晋禁近烬浸尽劲荆兢茎睛晶鲸京惊精粳经井警景颈静境敬镜径痉靖竟竞净炯窘揪究纠玖韭久灸九酒厩救旧臼舅咎就疚鞠拘狙疽居驹菊局咀矩举沮聚拒据巨具距踞锯俱句惧炬剧捐鹃娟倦眷卷绢撅攫抉掘倔爵觉决诀绝均菌钧军君峻俊竣浚郡骏喀咖卡咯开揩楷凯慨刊堪勘坎砍看康慷糠扛抗亢炕考拷烤靠坷苛柯棵磕颗科壳咳可渴克刻客课肯啃垦恳坑吭空恐孔控抠口扣寇枯哭窟苦酷库裤夸垮挎跨胯块筷侩快宽款匡筐狂框矿眶旷况亏盔岿窥葵奎魁傀馈愧溃坤昆捆困括扩廓阔垃拉喇蜡腊辣啦莱来赖蓝婪栏拦篮阑兰澜谰揽览懒缆烂滥琅榔狼廊郎朗浪捞劳牢老佬姥酪烙涝勒乐雷镭蕾磊累儡垒擂肋类泪棱楞冷厘梨犁黎篱狸离漓理李里鲤礼莉荔吏栗丽厉励砾历利傈例俐痢立粒沥隶力璃哩俩联莲连镰廉怜涟帘敛脸链恋炼练粮凉梁粱良两辆量晾亮谅撩聊僚疗燎寥辽潦了撂镣廖料列裂烈劣猎琳林磷霖临邻鳞淋凛赁吝拎玲菱零龄铃伶羚凌灵陵岭领另令溜琉榴硫馏留刘瘤流柳六龙聋咙笼窿隆垄拢陇楼娄搂篓漏陋芦卢颅庐炉掳卤虏鲁麓碌露路赂鹿潞禄录陆戮驴吕铝侣旅履屡缕虑氯律率滤绿峦挛孪滦卵乱掠略抡轮伦仑沦纶论萝螺罗逻锣箩骡裸落洛骆络妈麻玛码蚂马骂嘛吗埋买麦卖迈脉瞒馒蛮满蔓曼慢漫谩芒茫盲氓忙莽猫茅锚毛矛铆卯茂冒帽貌贸么玫枚梅酶霉煤没眉媒镁每美昧寐妹媚门闷们萌蒙檬盟锰猛梦孟眯醚靡糜迷谜弥米秘觅泌蜜密幂棉眠绵冕免勉娩缅面苗描瞄藐秒渺庙妙蔑灭民抿皿敏悯闽明螟鸣铭名命谬摸摹蘑模膜磨摩魔抹末莫墨默沫漠寞陌谋牟某拇牡亩姆母墓暮幕募慕木目睦牧穆拿哪呐钠那娜纳氖乃奶耐奈南男难囊挠脑恼闹淖呢馁内嫩能妮霓倪泥尼拟你匿腻逆溺蔫拈年碾撵捻念娘酿鸟尿捏聂孽啮镊镍涅您柠狞凝宁拧泞牛扭钮纽脓浓农弄奴努怒女暖虐疟挪懦糯诺哦欧鸥殴藕呕偶沤啪趴爬帕怕琶拍排牌徘湃派攀潘盘磐盼畔判叛乓庞旁耪胖抛咆刨炮袍跑泡呸胚培裴赔陪配佩沛喷盆砰抨烹澎彭蓬棚硼篷膨朋鹏捧碰坯砒霹批披劈琵毗啤脾疲皮匹痞僻屁譬篇偏片骗飘漂瓢票撇瞥拼频贫品聘乒坪苹萍平凭瓶评屏坡泼颇婆破魄迫粕剖扑铺仆莆葡菩蒲埔朴圃普浦谱曝瀑期欺栖戚妻七凄漆柒沏其棋奇歧畦崎脐齐旗祈祁骑起岂乞企启契砌器气迄弃汽泣讫掐恰洽牵扦钎铅千迁签仟谦乾黔钱钳前潜遣浅谴堑嵌欠歉枪呛腔羌墙蔷强抢橇锹敲悄桥瞧乔侨巧鞘撬翘峭俏窍切茄且怯窃钦侵亲秦琴勤芹擒禽寝沁青轻氢倾卿清擎晴氰情顷请庆琼穷秋丘邱球求囚酋泅趋区蛆曲躯屈驱渠取娶龋趣去圈颧权醛泉全痊拳犬券劝缺炔瘸却鹊榷确雀裙群然燃冉染瓤壤攘嚷让饶扰绕惹热壬仁人忍韧任认刃妊纫扔仍日戎茸蓉荣融熔溶容绒冗揉柔肉茹蠕儒孺如辱乳汝入褥软阮蕊瑞锐闰润若弱撒洒萨腮鳃塞赛三叁伞散桑嗓丧搔骚扫嫂瑟色涩森僧莎砂杀刹沙纱傻啥煞筛晒珊苫杉山删煽衫闪陕擅赡膳善汕扇缮墒伤商赏晌上尚裳梢捎稍烧芍勺韶少哨邵绍奢赊蛇舌舍赦摄射慑涉社设砷申呻伸身深娠绅神沈审婶甚肾慎渗声生甥牲升绳省盛剩胜圣师失狮施湿诗尸虱十石拾时什食蚀实识史矢使屎驶始式示士世柿事拭誓逝势是嗜噬适仕侍释饰氏市恃室视试收手首守寿授售受瘦兽蔬枢梳殊抒输叔舒淑疏书赎孰熟薯暑曙署蜀黍鼠属术述树束戍竖墅庶数漱恕刷耍摔衰甩帅栓拴霜双爽谁水睡税吮瞬顺舜说硕朔烁斯撕嘶思私司丝死肆寺嗣四伺似饲巳松耸怂颂送宋讼诵搜艘擞嗽苏酥俗素速粟僳塑溯宿诉肃酸蒜算虽隋随绥髓碎岁穗遂隧祟孙损笋蓑梭唆缩琐索锁所塌他它她塔獭挞蹋踏胎苔抬台泰酞太态汰坍摊贪瘫滩坛檀痰潭谭谈坦毯袒碳探叹炭汤塘搪堂棠膛唐糖倘躺淌趟烫掏涛滔绦萄桃逃淘陶讨套特藤腾疼誊梯剔踢锑提题蹄啼体替嚏惕涕剃屉天添填田甜恬舔腆挑条迢眺跳贴铁帖厅听烃汀廷停亭庭挺艇通桐酮瞳同铜彤童桶捅筒统痛偷投头透凸秃突图徒途涂屠土吐兔湍团推颓腿蜕褪退吞屯臀拖托脱鸵陀驮驼椭妥拓唾挖哇蛙洼娃瓦袜歪外豌弯湾玩顽丸烷完碗挽晚皖惋宛婉万腕汪王亡枉网往旺望忘妄威巍微危韦违桅围唯惟为潍维苇萎委伟伪尾纬未蔚味畏胃喂魏位渭谓尉慰卫瘟温蚊文闻纹吻稳紊问嗡翁瓮挝蜗涡窝我斡卧握沃巫呜钨乌污诬屋无芜梧吾吴毋武五捂午舞伍侮坞戊雾晤物勿务悟误昔熙析西硒矽晰嘻吸锡牺稀息希悉膝夕惜熄烯溪汐犀檄袭席习媳喜铣洗系隙戏细瞎虾匣霞辖暇峡侠狭下厦夏吓掀锨先仙鲜纤咸贤衔舷闲涎弦嫌显险现献县腺馅羡宪陷限线相厢镶香箱襄湘乡翔祥详想响享项巷橡像向象萧硝霄削哮嚣销消宵淆晓小孝校肖啸笑效楔些歇蝎鞋协挟携邪斜胁谐写械卸蟹懈泄泻谢屑薪芯锌欣辛新忻心信衅星腥猩惺兴刑型形邢行醒幸杏性姓兄凶胸匈汹雄熊休修羞朽嗅锈秀袖绣墟戌需虚嘘须徐许蓄酗叙旭序畜恤絮婿绪续轩喧宣悬旋玄选癣眩绚靴薛学穴雪血勋熏循旬询寻驯巡殉汛训讯逊迅压押鸦鸭呀丫芽牙蚜崖衙涯雅哑亚讶焉咽阉烟淹盐严研蜒岩延言颜阎炎沿奄掩眼衍演艳堰燕厌砚雁唁彦焰宴谚验殃央鸯秧杨扬佯疡羊洋阳氧仰痒养样漾邀腰妖瑶摇尧遥窑谣姚咬舀药要耀椰噎耶爷野冶也页掖业叶曳腋夜液一壹医揖铱依伊衣颐夷遗移仪胰疑沂宜姨彝椅蚁倚已乙矣以艺抑易邑屹亿役臆逸肄疫亦裔意毅忆义益溢诣议谊译异翼翌绎茵荫因殷音阴姻吟银淫寅饮尹引隐印英樱婴鹰应缨莹萤营荧蝇迎赢盈影颖硬映哟拥佣臃痈庸雍踊蛹咏泳涌永恿勇用幽优悠忧尤由邮铀犹油游酉有友右佑釉诱又幼迂淤于盂榆虞愚舆余俞逾鱼愉渝渔隅予娱雨与屿禹宇语羽玉域芋郁吁遇喻峪御愈欲狱育誉浴寓裕预豫驭鸳渊冤元垣袁原援辕园员圆猿源缘远苑愿怨院曰约越跃钥岳粤月悦阅耘云郧匀陨允运蕴酝晕韵孕匝砸杂栽哉灾宰载再在咱攒暂赞赃脏葬遭糟凿藻枣早澡蚤躁噪造皂灶燥责择则泽贼怎增憎曾赠扎喳渣札轧铡闸眨栅榨咋乍炸诈摘斋宅窄债寨瞻毡詹粘沾盏斩辗崭展蘸栈占战站湛绽樟章彰漳张掌涨杖丈帐账仗胀瘴障招昭找沼赵照罩兆肇召遮折哲蛰辙者锗蔗这浙珍斟真甄砧臻贞针侦枕疹诊震振镇阵蒸挣睁征狰争怔整拯正政帧症郑证芝枝支吱蜘知肢脂汁之织职直植殖执值侄址指止趾只旨纸志挚掷至致置帜峙制智秩稚质炙痔滞治窒中盅忠钟衷终种肿重仲众舟周州洲诌粥轴肘帚咒皱宙昼骤珠株蛛朱猪诸诛逐竹烛煮拄瞩嘱主著柱助蛀贮铸筑住注祝驻抓爪拽专砖转撰赚篆桩庄装妆撞壮状椎锥追赘坠缀谆准捉拙卓桌琢茁酌啄着灼浊兹咨资姿滋淄孜紫仔籽滓子自渍字鬃棕踪宗综总纵邹走奏揍租足卒族祖诅阻组钻纂嘴醉最罪尊遵昨左佐柞做作坐座亍丌兀丐廿卅丕亘丞鬲孬噩丨禺丿匕乇夭爻卮氐囟胤馗毓睾鼗丶亟鼐乜乩亓芈孛啬嘏仄厍厝厣厥厮靥赝匚叵匦匮匾赜卦卣刂刈刎刭刳刿剀剌剞剡剜蒯剽劂劁劐劓冂罔亻仃仉仂仨仡仫仞伛仳伢佤仵伥伧伉伫佞佧攸佚佝佟佗伲伽佶佴侑侉侃侏佾佻侪佼侬侔俦俨俪俅俚俣俜俑俟俸倩偌俳倬倏倮倭俾倜倌倥倨偾偃偕偈偎偬偻傥傧傩傺僖儆僭僬僦僮儇儋仝氽佘佥俎龠汆籴兮巽黉馘冁夔勹匍訇匐凫夙兕亠兖亳衮袤亵脔裒禀嬴蠃羸冫冱冽冼凇冖冢冥讠讦讧讪讴讵讷诂诃诋诏诎诒诓诔诖诘诙诜诟诠诤诨诩诮诰诳诶诹诼诿谀谂谄谇谌谏谑谒谔谕谖谙谛谘谝谟谠谡谥谧谪谫谮谯谲谳谵谶卩卺阝阢阡阱阪阽阼陂陉陔陟陧陬陲陴隈隍隗隰邗邛邝邙邬邡邴邳邶邺邸邰郏郅邾郐郄郇郓郦郢郜郗郛郫郯郾鄄鄢鄞鄣鄱鄯鄹酃酆刍奂劢劬劭劾哿勐勖勰叟燮矍廴凵凼鬯厶弁畚巯坌垩垡塾墼壅壑圩圬圪圳圹圮圯坜圻坂坩垅坫垆坼坻坨坭坶坳垭垤垌垲埏垧垴垓垠埕埘埚埙埒垸埴埯埸埤埝堋堍埽埭堀堞堙塄堠塥塬墁墉墚墀馨鼙懿艹艽艿芏芊芨芄芎芑芗芙芫芸芾芰苈苊苣芘芷芮苋苌苁芩芴芡芪芟苄苎芤苡茉苷苤茏茇苜苴苒苘茌苻苓茑茚茆茔茕苠苕茜荑荛荜茈莒茼茴茱莛荞茯荏荇荃荟荀茗荠茭茺茳荦荥荨茛荩荬荪荭荮莰荸莳莴莠莪莓莜莅荼莶莩荽莸荻莘莞莨莺莼菁萁菥菘堇萘萋菝菽菖萜萸萑萆菔菟萏萃菸菹菪菅菀萦菰菡葜葑葚葙葳蒇蒈葺蒉葸萼葆葩葶蒌蒎萱葭蓁蓍蓐蓦蒽蓓蓊蒿蒺蓠蒡蒹蒴蒗蓥蓣蔌甍蔸蓰蔹蔟蔺蕖蔻蓿蓼蕙蕈蕨蕤蕞蕺瞢蕃蕲蕻薤薨薇薏蕹薮薜薅薹薷薰藓藁藜藿蘧蘅蘩蘖蘼廾弈夼奁耷奕奚奘匏尢尥尬尴扌扪抟抻拊拚拗拮挢拶挹捋捃掭揶捱捺掎掴捭掬掊捩掮掼揲揸揠揿揄揞揎摒揆掾摅摁搋搛搠搌搦搡摞撄摭撖摺撷撸撙撺擀擐擗擤擢攉攥攮弋忒甙弑卟叱叽叩叨叻吒吖吆呋呒呓呔呖呃吡呗呙吣吲咂咔呷呱呤咚咛咄呶呦咝哐咭哂咴哒咧咦哓哔呲咣哕咻咿哌哙哚哜咩咪咤哝哏哞唛哧唠哽唔哳唢唣唏唑唧唪啧喏喵啉啭啁啕唿啐唼唷啖啵啶啷唳唰啜喋嗒喃喱喹喈喁喟啾嗖喑啻嗟喽喾喔喙嗪嗷嗉嘟嗑嗫嗬嗔嗦嗝嗄嗯嗥嗲嗳嗌嗍嗨嗵嗤辔嘞嘈嘌嘁嘤嘣嗾嘀嘧嘭噘嘹噗嘬噍噢噙噜噌噔嚆噤噱噫噻噼嚅嚓嚯囔囗囝囡囵囫囹囿圄圊圉圜帏帙帔帑帱帻帼帷幄幔幛幞幡岌屺岍岐岖岈岘岙岑岚岜岵岢岽岬岫岱岣峁岷峄峒峤峋峥崂崃崧崦崮崤崞崆崛嵘崾崴崽嵬嵛嵯嵝嵫嵋嵊嵩嵴嶂嶙嶝豳嶷巅彳彷徂徇徉後徕徙徜徨徭徵徼衢彡犭犰犴犷犸狃狁狎狍狒狨狯狩狲狴狷猁狳猃狺狻猗猓猡猊猞猝猕猢猹猥猬猸猱獐獍獗獠獬獯獾舛夥飧夤夂饣饧饨饩饪饫饬饴饷饽馀馄馇馊馍馐馑馓馔馕庀庑庋庖庥庠庹庵庾庳赓廒廑廛廨廪膺忄忉忖忏怃忮怄忡忤忾怅怆忪忭忸怙怵怦怛怏怍怩怫怊怿怡恸恹恻恺恂恪恽悖悚悭悝悃悒悌悛惬悻悱惝惘惆惚悴愠愦愕愣惴愀愎愫慊慵憬憔憧憷懔懵忝隳闩闫闱闳闵闶闼闾阃阄阆阈阊阋阌阍阏阒阕阖阗阙阚丬爿戕氵汔汜汊沣沅沐沔沌汨汩汴汶沆沩泐泔沭泷泸泱泗沲泠泖泺泫泮沱泓泯泾洹洧洌浃浈洇洄洙洎洫浍洮洵洚浏浒浔洳涑浯涞涠浞涓涔浜浠浼浣渚淇淅淞渎涿淠渑淦淝淙渖涫渌涮渫湮湎湫溲湟溆湓湔渲渥湄滟溱溘滠漭滢溥溧溽溻溷滗溴滏溏滂溟潢潆潇漤漕滹漯漶潋潴漪漉漩澉澍澌潸潲潼潺濑濉澧澹澶濂濡濮濞濠濯瀚瀣瀛瀹瀵灏灞宀宄宕宓宥宸甯骞搴寤寮褰寰蹇謇辶迓迕迥迮迤迩迦迳迨逅逄逋逦逑逍逖逡逵逶逭逯遄遑遒遐遨遘遢遛暹遴遽邂邈邃邋彐彗彖彘尻咫屐屙孱屣屦羼弪弩弭艴弼鬻屮妁妃妍妩妪妣妗姊妫妞妤姒妲妯姗妾娅娆姝娈姣姘姹娌娉娲娴娑娣娓婀婧婊婕娼婢婵胬媪媛婷婺媾嫫媲嫒嫔媸嫠嫣嫱嫖嫦嫘嫜嬉嬗嬖嬲嬷孀尕尜孚孥孳孑孓孢驵驷驸驺驿驽骀骁骅骈骊骐骒骓骖骘骛骜骝骟骠骢骣骥骧纟纡纣纥纨纩纭纰纾绀绁绂绉绋绌绐绔绗绛绠绡绨绫绮绯绱绲缍绶绺绻绾缁缂缃缇缈缋缌缏缑缒缗缙缜缛缟缡缢缣缤缥缦缧缪缫缬缭缯缰缱缲缳缵幺畿巛甾邕玎玑玮玢玟珏珂珑玷玳珀珉珈珥珙顼琊珩珧珞玺珲琏琪瑛琦琥琨琰琮琬琛琚瑁瑜瑗瑕瑙瑷瑭瑾璜璎璀璁璇璋璞璨璩璐璧瓒璺韪韫韬杌杓杞杈杩枥枇杪杳枘枧杵枨枞枭枋杷杼柰栉柘栊柩枰栌柙枵柚枳柝栀柃枸柢栎柁柽栲栳桠桡桎桢桄桤梃栝桕桦桁桧桀栾桊桉栩梵梏桴桷梓桫棂楮棼椟椠棹椤棰椋椁楗棣椐楱椹楠楂楝榄楫榀榘楸椴槌榇榈槎榉楦楣楹榛榧榻榫榭槔榱槁槊槟榕槠榍槿樯槭樗樘橥槲橄樾檠橐橛樵檎橹樽樨橘橼檑檐檩檗檫猷獒殁殂殇殄殒殓殍殚殛殡殪轫轭轱轲轳轵轶轸轷轹轺轼轾辁辂辄辇辋辍辎辏辘辚軎戋戗戛戟戢戡戥戤戬臧瓯瓴瓿甏甑甓攴旮旯旰昊昙杲昃昕昀炅曷昝昴昱昶昵耆晟晔晁晏晖晡晗晷暄暌暧暝暾曛曜曦曩贲贳贶贻贽赀赅赆赈赉赇赍赕赙觇觊觋觌觎觏觐觑牮犟牝牦牯牾牿犄犋犍犏犒挈挲掰搿擘耄毪毳毽毵毹氅氇氆氍氕氘氙氚氡氩氤氪氲攵敕敫牍牒牖爰虢刖肟肜肓肼朊肽肱肫肭肴肷胧胨胩胪胛胂胄胙胍胗朐胝胫胱胴胭脍脎胲胼朕脒豚脶脞脬脘脲腈腌腓腴腙腚腱腠腩腼腽腭腧塍媵膈膂膑滕膣膪臌朦臊膻臁膦欤欷欹歃歆歙飑飒飓飕飙飚殳彀毂觳斐齑斓於旆旄旃旌旎旒旖炀炜炖炝炻烀炷炫炱烨烊焐焓焖焯焱煳煜煨煅煲煊煸煺熘熳熵熨熠燠燔燧燹爝爨灬焘煦熹戾戽扃扈扉礻祀祆祉祛祜祓祚祢祗祠祯祧祺禅禊禚禧禳忑忐怼恝恚恧恁恙恣悫愆愍慝憩憝懋懑戆肀聿沓泶淼矶矸砀砉砗砘砑斫砭砜砝砹砺砻砟砼砥砬砣砩硎硭硖硗砦硐硇硌硪碛碓碚碇碜碡碣碲碹碥磔磙磉磬磲礅磴礓礤礞礴龛黹黻黼盱眄眍盹眇眈眚眢眙眭眦眵眸睐睑睇睃睚睨睢睥睿瞍睽瞀瞌瞑瞟瞠瞰瞵瞽町畀畎畋畈畛畲畹疃罘罡罟詈罨罴罱罹羁罾盍盥蠲钅钆钇钋钊钌钍钏钐钔钗钕钚钛钜钣钤钫钪钭钬钯钰钲钴钶钷钸钹钺钼钽钿铄铈铉铊铋铌铍铎铐铑铒铕铖铗铙铘铛铞铟铠铢铤铥铧铨铪铩铫铮铯铳铴铵铷铹铼铽铿锃锂锆锇锉锊锍锎锏锒锓锔锕锖锘锛锝锞锟锢锪锫锩锬锱锲锴锶锷锸锼锾锿镂锵镄镅镆镉镌镎镏镒镓镔镖镗镘镙镛镞镟镝镡镢镤镥镦镧镨镩镪镫镬镯镱镲镳锺矧矬雉秕秭秣秫稆嵇稃稂稞稔稹稷穑黏馥穰皈皎皓皙皤瓞瓠甬鸠鸢鸨鸩鸪鸫鸬鸲鸱鸶鸸鸷鸹鸺鸾鹁鹂鹄鹆鹇鹈鹉鹋鹌鹎鹑鹕鹗鹚鹛鹜鹞鹣鹦鹧鹨鹩鹪鹫鹬鹱鹭鹳疒疔疖疠疝疬疣疳疴疸痄疱疰痃痂痖痍痣痨痦痤痫痧瘃痱痼痿瘐瘀瘅瘌瘗瘊瘥瘘瘕瘙瘛瘼瘢瘠癀瘭瘰瘿瘵癃瘾瘳癍癞癔癜癖癫癯翊竦穸穹窀窆窈窕窦窠窬窨窭窳衤衩衲衽衿袂袢裆袷袼裉裢裎裣裥裱褚裼裨裾裰褡褙褓褛褊褴褫褶襁襦襻疋胥皲皴矜耒耔耖耜耠耢耥耦耧耩耨耱耋耵聃聆聍聒聩聱覃顸颀颃颉颌颍颏颔颚颛颞颟颡颢颥颦虍虔虬虮虿虺虼虻蚨蚍蚋蚬蚝蚧蚣蚪蚓蚩蚶蛄蚵蛎蚰蚺蚱蚯蛉蛏蚴蛩蛱蛲蛭蛳蛐蜓蛞蛴蛟蛘蛑蜃蜇蛸蜈蜊蜍蜉蜣蜻蜞蜥蜮蜚蜾蝈蜴蜱蜩蜷蜿螂蜢蝽蝾蝻蝠蝰蝌蝮螋蝓蝣蝼蝤蝙蝥螓螯螨蟒蟆螈螅螭螗螃螫蟥螬螵螳蟋蟓螽蟑蟀蟊蟛蟪蟠蟮蠖蠓蟾蠊蠛蠡蠹蠼缶罂罄罅舐竺竽笈笃笄笕笊笫笏筇笸笪笙笮笱笠笥笤笳笾笞筘筚筅筵筌筝筠筮筻筢筲筱箐箦箧箸箬箝箨箅箪箜箢箫箴篑篁篌篝篚篥篦篪簌篾篼簏簖簋簟簪簦簸籁籀臾舁舂舄臬衄舡舢舣舭舯舨舫舸舻舳舴舾艄艉艋艏艚艟艨衾袅袈裘裟襞羝羟羧羯羰羲籼敉粑粝粜粞粢粲粼粽糁糇糌糍糈糅糗糨艮暨羿翎翕翥翡翦翩翮翳糸絷綦綮繇纛麸麴赳趄趔趑趱赧赭豇豉酊酐酎酏酤酢酡酰酩酯酽酾酲酴酹醌醅醐醍醑醢醣醪醭醮醯醵醴醺豕鹾趸跫踅蹙蹩趵趿趼趺跄跖跗跚跞跎跏跛跆跬跷跸跣跹跻跤踉跽踔踝踟踬踮踣踯踺蹀踹踵踽踱蹉蹁蹂蹑蹒蹊蹰蹶蹼蹯蹴躅躏躔躐躜躞豸貂貊貅貘貔斛觖觞觚觜觥觫觯訾謦靓雩雳雯霆霁霈霏霎霪霭霰霾龀龃龅龆龇龈龉龊龌黾鼋鼍隹隼隽雎雒瞿雠銎銮鋈錾鍪鏊鎏鐾鑫鱿鲂鲅鲆鲇鲈稣鲋鲎鲐鲑鲒鲔鲕鲚鲛鲞鲟鲠鲡鲢鲣鲥鲦鲧鲨鲩鲫鲭鲮鲰鲱鲲鲳鲴鲵鲶鲷鲺鲻鲼鲽鳄鳅鳆鳇鳊鳋鳌鳍鳎鳏鳐鳓鳔鳕鳗鳘鳙鳜鳝鳟鳢靼鞅鞑鞒鞔鞯鞫鞣鞲鞴骱骰骷鹘骶骺骼髁髀髅髂髋髌髑魅魃魇魉魈魍魑飨餍餮饕饔髟髡髦髯髫髻髭髹鬈鬏鬓鬟鬣麽麾縻麂麇麈麋麒鏖麝麟黛黜黝黠黟黢黩黧黥黪黯鼢鼬鼯鼹鼷鼽鼾齄';
  const PY_CODES = '0A-0A-0AG0AG0AG0AG0AG0AG0AG0AG0AG0AG0AG0AG0AG0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0A-0A-0A-0A-0A-0A-0A-0A-0A-CA-CA-CA-CA-CA-CA-CA-CA-CA-CA-CA-CA-CA-CA-CA-CA-CA-CA-CAGCAGCAGCAGCAGCAGCAGCAGCANCANCANCANCANCANCANCANCANCANCANCANCANCANCANCANCANCANCANCANCANCANCANCANCANCANCANCA-CA-CA-CA-CO-CA-CA-CA-CA-CA-CA-CA-CA-CA-CA-CA-CA-CEGCEGCEGCEGCEGCEGCEGCEGCEGCEGCEGCEGCEGCEGCEGCENCENCENCENCENCENCENCENCENCENCI-CI-CI-CI-CI-CI-CI-CI-CI-CI-CI-CI-CI-CI-CI-CI-CI-CI-CI-CI-CI-CI-CI-CI-CANCANCANCANCANCANCANCANCANCANCANCANCA-CA-CA-CA-CE-CE-CE-CE-CINCINCINCINCINCINCINCINCINCINCINCINCINCINCINCO-CO-CO-CO-CO-CO-CO-CO-CO-CO-CO-CO-CO-CO-CO-CO-CO-CO-CO-CU-CO-CU-CU-CU-CU-CU-CU-CU-CU-CU-SA-SAGSAGSAGSAGSAGSAGSAGSAGSAGSAGSAGSANSANSANSANSANSANSANSANSANSANSANSANSA-SA-SA-SA-SA-SE-SE-SE-SE-SE-SENSENRA-RA-RA-RA-RA-RA-RA-RA-RA-RA-RA-RAGRAGRAGRANSANRANRANRANRANRANRANRANRANRANRANRANRANRANRANRANRANRANRANRANRANRANRA-RA-RA-RA-RA-RA-RA-RA-RA-RE-RE-RE-RE-RE-RE-RENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RONRONRONRONRONROGROGROGROGROGROGROGROGROGROGROGROGRU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RAGRANRANRANRANRANRANRANRANRANRANRANRANRANRI-RI-RI-RI-RI-RUNRUNRUNRUNRUNRUNRUNRO-RO-SI-SI-SI-SI-SI-SI-SI-SI-SI-SI-SI-SI-SONSONSONSONSONSONSOGSU-SU-SU-SU-SANSANSANSI-SI-SI-SI-SI-SI-SI-SI-SUNSUNSUNSO-SO-SO-SO-SO-SO-TA-TA-TA-TA-TA-TA-TAGTAGTAGTAGTAGTAGTAGTAGTAGTAGTAGTAGTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTA-TA-TA-TA-TA-TA-TA-TA-TA-TA-TA-TA-TE-TE-TE-TENTENTENTENTENTENTENTI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTA-TA-TA-TA-TA-TA-TA-TA-TA-TE-TE-TE-TE-TE-TE-TE-TINTINTINTINTINTINTINTINTINTI-TONTONTONTONTONTONTONTONTONTONTOGTOGTOGTOGTOGTOGTOGTU-TU-TU-TU-TU-TU-TU-TU-TU-TU-TU-TU-TU-TU-TU-TANTANTANTANTANTANTI-TI-TI-TI-TUNTUNTUNTUNTUNTUNTUNTUNTUNTO-TO-TO-TO-TO-TO-TO-TO-TO-TO-TO-TO-0E-0E-0E-0E-0E-0E-0E-0E-0E-0E-0E-0E-0E-0EN0E-0E-0E-0E-0E-0E-0E-0E-FA-FA-FA-FA-FA-FA-FA-FA-FANFANFANFANFANFANFANFANFANFANFANFANFANFANFANFANFANFANFANFANFANFANFANFANFANFANFANFANFEGFEGFEGFEGFEGFEGFEGFEGFEGFEGFEGFEGFENFENFENFENFENFENFENFENFENFENFENFENFENFENFENFENFENFENFENFENFENFENFENFENFENFENFENFENFENFENFU-FOGFU-FU-FU-FU-FU-FU-FU-FU-FU-FU-FU-FU-FU-FU-FU-FU-FU-FU-FU-FU-FU-FU-FU-FU-CU-FU-FU-FU-FU-FU-FU-FU-FU-FU-FU-FU-FU-FU-FU-FU-FU-FU-FU-FU-FU-GA-GA-GAGGAGGAGGAGGAGGAGGANGANGANGANGANGANGANGANGANGANGANGANGANGANGANGANGANGANGANGANGA-GA-GA-GA-GA-GA-GA-GA-GA-GA-GE-GE-GE-GE-GE-GE-GE-GE-GE-GE-GE-GA-GE-GE-GE-GE-GE-GEGGENGENGENGENGENGENGENGENGENGONGONGONGONGONGONGONGONGONGONGONGONGONGONGONGOGGOGGOGGOGGOGGOGGOGGOGGOGGU-GU-GU-GU-GU-GU-GU-GU-GU-GU-GU-GU-GU-GU-GU-GU-GU-GU-GA-GA-GA-GA-GA-GA-GAGGAGGAGGANGANGANGANGANGANGANGANGANGANGANGANGANGANGI-GI-GI-GI-GI-GI-GI-GI-GI-GI-GI-GI-GI-GI-GI-GI-GUNGUNGUNGO-GO-GO-GO-GO-GO-GA-GAGGAGGAGGAGGAGGAGGAGGANGANGANGANGANGANGANGANGANGANGANGANGANGANGANGANGANGANGANGANGANGANGA-GA-GA-GA-GA-GA-GA-GA-GA-GE-GE-GE-GE-GE-GE-GE-GE-GE-GE-GA-GE-GE-GE-GE-GE-GE-GE-GEGGEGGENGENGENGENGENGENGENGENGENGONGONGONGONGONGONGONGONGONGOGGOGGOGGOGGOGGOGGOGGU-GU-GU-GU-GU-GU-GU-GU-GU-GU-GU-GU-GU-GU-GU-GU-GU-GU-GA-GA-GA-GA-GA-GA-GA-GA-GA-GAGGAGGAGGAGGAGGANGANGANGAGGANGANGANGANGANGANGANGANGANGANGANGANGANGANGANGANGANGANGANGANGANGANGANGANGI-GI-GI-GI-GI-GI-GI-GI-GI-GI-GI-GI-GI-GI-GI-GI-GI-GI-GI-GI-GI-GUNGUNGUNGUNGUNGUNGO-GO-GO-GO-GO-GO-GO-GO-GO-GO-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JA-JA-JA-JA-JA-JA-JA-JA-JA-JA-JA-JA-JA-JA-JA-JA-JA-JANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANGANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJA-JA-JA-JA-JA-JA-JA-JA-JA-JA-JE-JA-JA-JA-JA-JA-JA-JA-JA-JA-JA-JA-JA-JA-JA-JA-JA-JA-JE-JE-JE-JE-JE-JE-JE-JE-JE-JU-JE-JE-JE-JE-JE-JE-JE-JE-JE-JI-JE-JE-JE-JE-JE-JE-JE-JINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJONJONJI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JU-JU-JU-JU-JU-JU-JU-JU-JU-JU-JU-JU-JU-JU-JU-JU-JU-JU-JU-JU-JU-JU-JU-JU-JU-JANJANJANJANJANJANJANJE-JE-JE-JE-JE-JE-JE-JE-JE-JE-JUNJUNJUNJUNJUNJUNJUNJUNJUNJUNJUNGA-GA-GA-GE-GAGGAGGAGGAGGAGGANGANGANGANGANGANGANGANGANGANGANGANGANGA-GA-GA-GA-GE-GE-GE-GE-GE-GE-GE-GE-GE-GE-GE-GE-GE-GE-GE-GENGENGENGENGENGENGONGONGONGONGOGGOGGOGGOGGU-GU-GU-GU-GU-GU-GU-GA-GA-GA-GA-GA-GAGGAGGAGGAGGANGANGANGANGANGANGANGANGANGANGI-GI-GI-GI-GI-GI-GI-GI-GI-GI-GI-GUNGUNGUNGUNGO-GO-GO-GO-TA-TA-TA-TA-TA-TA-TA-TAGTAGTAGTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTA-TA-TA-TA-TA-TA-TA-TA-TA-TEGTE-TEGTEGTEGTEGTEGTEGTEGTEGTE-TEGTEGTENTENTENTI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TA-TANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTA-TA-TA-TA-TA-TA-TA-TA-TE-TA-TA-TA-TA-TE-TE-TE-TE-TE-TINTINTINTINTINTINTINTINTINTINTINTINTINTINTINTINTINTINTINTINTINTINTINTINTINTINTI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TONTONTONTONTONTONTONTONTONTOGTOGTOGTOGTOGTOGTU-TU-TU-TU-TU-TU-TU-TU-TU-TU-TU-TU-TU-TU-TU-TU-TU-TU-TU-TU-TV-TV-TV-TV-TV-TV-TV-TV-TV-TV-TV-TV-TV-TV-TANTANTANTANTANTANTV-TV-TUNTUNTUNTUNTUNTUNTUNTO-TO-TO-TO-TO-TO-TO-TO-TO-TO-TO-TO-CA-CA-CA-CA-CA-CA-CA-CA-CA-CAGCAGCAGCAGCAGCAGCANCANCANCANCANCANCANCANCANCANCANCANCANCANCANCA-CA-CA-CA-CA-CA-CA-CA-CA-CA-CA-CA-CE-CEGCEGCEGCEGCEGCEGCEGCEGCEGCEGCEGCEGCEGCEGCEGCEGCENCENCENCENCENCENCENCENCENCENCENCI-CI-CI-CI-CI-CI-CI-CI-CI-CI-CI-CI-CI-CI-CANCANCANCANCANCANCANCANCANCA-CA-CA-CA-CA-CA-CA-CA-CE-CE-CINCINCINCINCINCINCINCINCINCINCINCINCI-CO-CO-CO-CO-CO-CO-CO-CO-CO-CO-CO-CO-CO-CO-CO-CO-CO-COGCOGCOGCU-CU-CU-CU-CU-CU-CU-CU-CU-CU-CU-CU-CU-CU-CU-TA-TA-TA-TA-TA-TA-TA-TAGTAGTAGTAGTAGTANTANTANTANTA-TA-TA-TA-TA-TE-TEGTEGTENTENTI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TANTANTANTANTANTANTANTANTANTA-TA-TE-TE-TE-TE-TE-TE-TE-TINTINTINTINTINTINTINTI-TI-TI-TI-TONTONTONTONTU-TU-TU-TV-TANTV-TV-TO-TO-TO-TO-0O-0OG0OG0OG0OG0OG0OG0OGCA-CA-CA-CA-CA-CA-CAGCAGCAGCAGCAGCAGCANCANCANCANCANCANCANCANCANCANCANCANCANCA-CA-CA-CA-CA-CA-CA-CEGCEGCEGCEGCEGCEGCEGCEGCEGCENCENCENCENCENCENCENCENCENCENCENCENCENCENCENCENCI-CI-CI-CI-CI-CI-CI-CI-CI-CI-CI-CI-CI-CI-CI-CI-CI-CANCANCANCANCA-CA-CA-CA-CE-CE-CINCINCINCINCINCINCINCINCINCINCINCINCINCINCO-CO-CO-CO-CO-CO-CO-CO-COGCU-CU-CU-CU-CU-CU-CU-CU-CU-CU-CU-CU-CU-CU-CU-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JA-JA-JA-JANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJA-JA-JA-JA-JA-JA-JA-JA-JA-JA-JA-JA-JA-JA-JA-JE-JA-JE-JE-JE-JINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJONJONJI-JI-JI-JI-JI-JI-JI-JI-JU-JU-JU-JU-JU-JU-JU-JU-JU-JU-JU-JU-JU-JANJANJANJANJANJANJANJANJANJANJANJE-JE-JE-JE-JE-JE-JE-JE-JUNJUNRANRANRANRANRANRANRANRANRANRA-RA-RA-RE-RE-RENRENRENRENRENRENRENRENRENRENRENRENRI-RONRONRONRONRONRONRONRONRONRONROGROGROGRU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RANRANRI-RI-RI-RUNRUNRO-RO-SA-SA-SA-SAGSAGSAGSAGSANSANSANSANSANSANSANSA-SA-SA-SA-SE-SE-SE-SENSENRA-RA-RA-RA-RA-RA-RA-RA-RA-RAGRAGRANRANRANRANRANRANRANRANRANRANRANRANRANRANRANRANRANRANRANRANRANRANRANRANRA-RA-RA-RA-RA-RA-RA-RA-RA-RA-RA-RE-RE-RE-RE-RE-RE-RE-RE-RE-RE-RE-RE-RENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RENRI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-ROGROGROGROGROGROGROGROGROGROGRU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RA-RA-RAGRAGRAGRAGRANRANRANRANRANRI-RI-RI-RI-RUNRUNRUNRUNRO-RO-RO-RO-SI-SI-SI-SI-SI-SI-SI-SI-SI-SI-SI-SI-SI-RI-SI-SI-SONSONSONSONSONSONSONSONSOGSOGSOGSOGSU-SU-SU-SU-SU-SU-SU-SU-SU-SU-SU-SU-SANSANSANSI-SI-SI-SI-SI-SI-SI-SI-SI-SI-SI-SUNSUNSUNSO-SO-SO-SO-SO-SO-SO-SO-TA-TA-TA-TA-TA-TA-TA-TA-TA-TAGTAGTAGTAGTAGTAGTAGTAGTAGTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTANTA-TA-TA-TA-TA-TA-TA-TA-TA-TA-TA-TE-TENTENTENTENTI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TI-TANTANTANTANTANTANTANTANTA-TA-TA-TA-TA-TE-TE-TE-TINTINTINTINTINTINTINTINTINTINTONTONTONTONTONTONTONTONTONTONTONTONTONTOGTOGTOGTOGTU-TU-TU-TU-TU-TU-TU-TU-TU-TU-TU-TANTANTI-TI-TI-TI-TI-TI-TUNTUNTUNTO-TO-TO-TO-TO-TO-TO-TO-TO-TO-TO-0A-0A-0A-0A-0A-0A-0A-0AG0AG0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0EG0EG0EG0EG0EG0EG0EG0EG0EG0EG0EG0EG0EG0EG0EG0EG0EG0EG0EG0EG0EG0EG0EG0EG0EG0EG0EG0EG0EG0EG0EG0EG0EG0EN0EN0EN0EN0EN0EN0EN0EN0EN0EN0EN0EN0EN0O-0O-0O-0O-0O-0O-0O-0O-0O-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JI-JA-JA-JA-JA-JA-JA-JA-JA-JA-JA-RA-JA-JA-JANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJANJA-JA-JA-JE-JA-JA-JA-JA-JA-JA-JA-JA-JA-JA-JA-JA-JA-JA-JE-JE-JE-JE-JE-JE-JE-JE-JE-JE-JE-JE-JE-JE-JE-JE-JE-JE-JE-JE-JE-JINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJINJONJONJONJONJONJONJONJI-JI-JI-JI-JI-JI-JI-JI-JI-JU-JU-JU-JU-JU-JU-JU-JU-JU-JU-JU-JU-JU-RU-JU-JU-JU-JU-JU-JANJANJANJANJANJANJANJANJANJANJE-JE-JE-JE-JE-JE-JUNJUNJUNJUNJUNJUNJUNJUNJUNJUNJUNJUNJUNJUN0A-0A-0A-0A-0A-0A-0A-0A-0A-0A-0A-0A-0A-0A-0A-0A-0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0A-0A-0A-0A-0A-0A-0A-0A-0A-0A-0A-0A-0A-0A-0A-0E-0E-0E-0E-0E-0E-0E-0E-0E-0E-0E-0E-0E-0E-0E-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0I-0IN0IN0IN0IN0IN0IN0IN0IN0IN0IN0IN0IN0IN0IN0IN0IN0IN0IN0IN0IN0IN0IN0IN0IN0IN0IN0IN0IN0IN0IN0IN0IN0IN0IN0O-0ON0ON0ON0ON0ON0ON0ON0ON0ON0ON0ON0ON0ON0ON0ON0OG0OG0OG0OG0OG0OG0OG0OG0OG0OG0OG0OG0OG0OG0OG0OG0OG0OG0OG0OG0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-JU-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0U-0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0AN0E-0E-0E-0E-0A-0E-0E-0E-0E-0E-0UN0UN0UN0UN0UN0UN0UN0UN0UN0UN0UN0UNSA-SA-SA-SAGSAGSAGSAGSAGSAGSAGSANSANSANSANSANSANSANSA-SA-SA-SA-SA-SA-SA-SA-SA-SA-SA-SA-SA-SA-SE-SE-SE-SE-SEGSENSENSENSENSENRA-RA-RA-RA-0A-RA-RA-RA-RA-RA-SA-RA-RA-RA-RAGRAGRAGRAGRAGRAGRANRANRANRANRANRANRANTANRANRANRANRANRANRANRANRANRANRANRANRANRANRANRANRANRANRANRANRANRANRANRANRANRA-RA-RA-RA-RA-RA-RA-RA-RA-RA-RE-RE-RE-RE-RE-RE-RE-RE-RE-RE-RENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRENRI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RI-RONRONRONRONRONRONRONRONRONRONRONROGROGROGROGROGROGROGROGROGROGROGROGROGROGRU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RU-RA-RA-RAGRANRANRANRANRANRANRANRANRANRANRANRANRANRI-RI-RI-RI-RI-RI-RUNRUNRO-RO-RO-RO-SO-RO-RO-RO-RE-RO-RO-SI-SI-SI-SI-SI-SI-SI-SI-SAGSI-SI-SI-SI-SI-SI-SONSONSONSONSONSONSONSOGSOGSOGSOGSU-SU-SU-SU-SU-SU-SU-SU-SANSANSI-SI-SI-SI-SUNSUNSO-SO-SO-RA-SO-SO-SO-SO-RU-JI-0U-GAGTANSA-CI-GENRENGE-TA-0E-GUN0U-CE-CI-TO-0A-0A-RI-TI-JIN0INGI-0U-GA-TA-RU-JI-TAGCE-JI-JI-CI-CEGSE-GU-SE-RE-SO-0ANJE-SI-0E-0ANFANCO-GI-GI-CANSE-GA-0OGTA-0I-0ENJINGU-GI-GAGTA-JI-RAN0ANGAGCA-JE-JA-GO-0I-JON0ANRENTINRANTE-SA-GE-CU-REN0U-CI-0A-0A-0U-RANSANGANRU-TINGA-0OG0I-GOGTONTO-TI-GA-JI-0E-0OGGA-GANRU-0I-TA-RAGJA-TONCOGROG0ANTI-JI-TI-0U-CIN0ONJI-FENJANRO-CAGRO-RU-TO-0O-CI-TI-GANGONJU-FEN0ANJE-JI-0EGSONTOGTANCINTO-RI-JI-JINJANJA-JI-TONJANTANTONTUNRE-JANSU-0E-SANTI-JI-JUNGONGO-RANGI-CA-CU-GONFU-FU-SU-SI-TOG0ANCO-GUNCA-JE-TANCOGCIN0INTO-TEGCINGU-TE-JANSONCI-RONCIN0ANJE-GONRAN0OGJU-TE-GU-GE-TI-RA-JU-0I-GANTEGGA-JI-GI-RENGOGJANRENGUNJU-JA-GA-GAN0EGSOGRO-0EG0U-RENRANSI-RENJANJE-0E-0E-0U-JAN0ANTI-SI-CANCO-TANSU-RI-CI-RE-JANSENJA-JE-0ANRANRENJE-JINFU-0U-JANJINCANTANSO-CEGJINGAGRI-TE-SOGRI-CI-0EGGANGI-JI-GANJONGANCAN0U-FANCINCI-CEG0E-TI-TAGJA-RI-RU-GAGJE-GAN0UNTI-0INGA-JI-FU-CI-TAN0ANJAN0AN0INRANCO-RANSOGTINFENRU-GANCAGJU-RA-GE-GE-CENJU-JE-SOGJE-JE-0INJANTANRANSI-CANCENJI-CEN0E-FA-RU-JI-0ONGE-0EG0U-GE-RENGANCI-0I-TI-JI-CANGANTONTANTU-RE-RI-TO-TI-CU-0A-0A-TE-TONGAGRANRANTA-GAG0INRENRI-GO-JUNTE-0ANRI-0AN0I-CI-TANCENTU-SA-TAGGU-TE-0INTENGOGGE-0ANCAN0ONTANRI-JINCI-0I-SA-JA-TAGTU-JANJI-0ANJONJI-JANFU-0AN0UNFEGJI-TI-0E-JU-CI-RI-RI-JANRANSONJIN0U-JANJI-RANCANRU-GOG0I-CO-GANCE-TONCA-CU-JU-RANJINRI-FU-TINTA-0INCA-0INJONCINRA-JANTI-RA-CI-SI-JU-TONGI-RU-TINJA-FU-RENJINJANGI-JUNCINJI-JA-RONJANTO-JINJUNGENJINCAGSUNGONROGGANCI-RI-0O-0OG0E-CEG0OGTI-TU-JANFU-SI-0OGTI-RENGANTAN0INRUNJINJI-JI-SONJINTAGJI-CA-RU-RANTE-0U-GANCI-FU-TU-TANSI-0ANJU-TANJAN0AN0INGU-GANJA-FENRENJAN0EGRANGAGJI-GI-JI-0E-CA-CA-TINTOGCAGJANJA-RENRI-RU-CO-0ENCEG0ENGA-JI-TI-CANJANRO-TAN0IN0U-SU-CENTOGJI-TANSU-TINJU-GOGJU-TA-GI-JUNJE-RI-SI-JI-CENFANJI-GONJE-GON0EG0I-0ENSOGCI-GA-TAGRU-JUNJANGA-TI-GO-JU-GENFANTE-CI-GON0I-GANTANTA-0I-JI-SANCA-0OGTA-GA-GANROGCENTANRENFU-CAN0A-JE-JA-SA-0I-TV-JUNTAN0E-0AGTA-JI-GAGCAGJU-COGTE-JANGANTE-RA-0A-JIN0U-0ANJANCINGI-0ANRU-0ENRAGJANRO-RANTO-SANTO-0INRI-GANRE-JE-TU-SUNSANGANGANCI-JINRO-GO-SANTAN0I-TE-TAGRI-CU-RI-JI-GOGTA-TE-RA-0A-0A-FU-0U-0I-TAGTI-0E-CI-CEGGO-JIN0INSA-GA-GA-GU-TINTONTINTO-TA-0OGSI-GANJI-RENGI-TA-TE-0I-JA-CI-SI-GANGI-JI-0I-CAGGAGTO-JI-CE-CI-RA-TONGENCOGCA-RI-TA-GEN0U-RA-SO-SA-JI-SO-JI-FENSE-TO-CA-TINRANRA-TA-GU-SI-RA-0O-TANCO-TINTANTI-RA-RAGTE-TA-TANTI-GI-JE-0ONGI-JI-SOG0INRI-JE-TOGGU-0O-GI-JIN0A-SU-TU-GE-TE-GE-RENSO-GE-0A-TE-GA-TE-0AG0AGSO-GAGTONRI-CEGTEGSA-CA-JI-0INCENSOGTI-CI-CENJE-TA-CU-RAGJA-0O-JINTU-SENTENGA-JINJE-0I-SAGCI-RU-SA-GO-TAN0EGJANTANTUNGU-TIN0OG0U-JIN0U-GAN0EGRI-CEGTANROGSE-GO-0EG0O-CANRANFU-FANJI-JI-JANJI-JU-0A-JAN0A-SENTANCA-GU-GE-TONJA-JI-TAGGOGCA-CIN0I-TONJA-JUNRENTA-TAGSON0ANGU-JA-GO-GONJE-RON0A-0AGSAG0EG0U-SO-TOGSI-CEGRENSONJI-RANTINTENCIN0I-TANRI-CANSU-JUN0ANGOGTAGJI-RANGAN0A-RENJA-JU-RANJANJI-0ANGANCA-TI-0UNJA-CA-FEGRONGAGROGSUNCI-JANTI-0U-JAN0INSAN0I-GO-TO-TI-RE-SU-CI-GU-RA-0EG0EGCEGTA-RANJINJE-TA-JE-JUNGANRANGO-SUN0INRI-RI-TANTUNJI-REN0U-RI-0I-JANCO-0U-GUNRA-SOGCO-JI-JINSANRANTANCI-0U-GI-CA-JI-JANTO-0AN0U-CI-GEN0A-JINRANJE-TIN0INJINTA-SUNRAN0U-RI-0OGRON0U-GAGRANRANSONCANTI-GU-RU-CENTA-0ANSO-TI-FU-RA-0I-0I-TON0ANSE-GAGJUNGE-0UNCEGSONJANGI-GUN0I-TI-JANJE-JINFEGRAN0ANROGGU-SI-0UNGI-0E-TENRI-JA-CI-SU-JAN0ONJINJA-RONRU-TINCENTANGI-RAN0AN0EGGONCINGANTA-TV-GUNJI-TAN0U-RANJI-0ENGUN0E-JU-JE-GE-TANJE-GANJANCANJANRI-JI-SI-RA-FEN0ANCU-CANTUNCI-GU-CAN0ENGAN0EGTE-GANRU-TONTU-0ANSI-TO-TINCA-TO-JANCANTO-GONCINJINGAN0EGTE-JA-REN0INGI-RU-JI-JU-GI-TA-JUNJANTI-GU-JUNRU-SU-0U-TAG0EGRO-JANSENCANJI-CEGGANRU-JI-JI-SONTU-RO-CI-CANGANFEGSONRENGANTU-RANJE-0ANCANJA-SOGGANJU-CENJANJAN0O-CEG0ANJINGE-RE-CAN0INCU-TI-RU-TA-GUNCI-JI-FU-TANCANCINGAN0INJA-TANSA-GU-TO-GANTANRU-0I-TU-JANGANRU-SI-RANRA-TONRANTAGSI-TI-TANRANTANRU-CU-CI-GA-RO-GANJE-0IN0E-FENGA-CA-CANGI-TANCI-0OGRENTINJANJAN0U-TA-JANGANJANJANRO-0A-0U-JONSE-0I-0E-JA-JINTAGGOGCANCU-TI-JI-JA-TI-JUNGI-0EGGANTU-RANGANJI-JA-0A-GOGTA-TI-JANTINJU-JE-CA-SI-TA-JI-GI-TANRI-GA-RI-JI-0E-SANJI-JU-RANJINTU-CI-FU-CI-0U-RE-RO-FEG0AN0U-0U-CI-JINSI-GI-TI-0U-SI-TA-ROGRANJE-0A-RA-RU-TANJA-CINRA-TI-CIN0A-JANSO-TI-0EG0E-JINCA-JE-RANCI-RANTU-0A-0ANTIN0U-GOGCO-CI-0AGCINRI-TI-0ANJANCA-RANTEGRANJI-RANCI-TA-CA-RANGA-GA-FU-TU-SI-JE-JE-CA-SANSI-FU-SOG0I-TU-TAGJA-GA-CANTI-JI-GE-RI-SANRI-0U-0A-TI-RANCA-SONRANJI-JANSI-0U-ROGGE-0ANGAN0UNCI-RU-GANJE-FU-ROGFU-RU-TAGGU-GANJANGENJA-TI-TINJI-FEGRANGUNTO-ROGTI-JAN0ANSI-GE-JANTI-CA-GI-SI-CANGOGRI-CINJINRENRU-GA-TI-0I-JANCINCA-CANTEGCOGSA-JE-TA-SENJANJANJA-GANSAN0A-JI-RANSAG0ONTINJI-0EGCIN0ENJE-GE-TONTANTAGCO-CINJA-0E-GONJU-0A-GAN0A-TO-JI-GI-TANJI-0INJI-GU-GUN0ANSON0ANRENJU-CA-0U-0ANJA-TA-0AGTANJINGAN0INSI-SONJANRANCU-SANJU-TU-CI-SAN0EN0EG0UNTA-0U-CA-JI-RA-CA-TI-CI-CA-0A-RI-JANRU-RENSONJA-FANCA-RU-TAGRI-RE-TONJI-CINTU-JA-JA-0OGRI-TO-RI-TINGOGTI-TI-TO-RENGA-TA-0A-RA-RI-RENGANJI-TINGA-JI-GA-GENGI-JE-TANJAN0ANJU-FANGU-FU-JE-SI-SO-TINRU-FENTU-JANRA-TO-RI-TANGO-JANTI-JU-SOGRENTANRA-TANTANJI-CINJU-JI-TANRI-RENTV-RA-JU-JANCEG0INRENFEGTA-SUNJE-GA-SI-GA-RO-CINRONRU-JE-JINJANJI-RU-TANRU-GU-GAN0E-JINTO-JE-JA-JINTU-SUNJI-JU-0ANTEG0ANTINCO-RA-0OG0A-CO-SU-RANTAN0UNTANCA-TANJI-CIN0I-REN0E-GU-GE-TU-RI-0I-RENGU-TI-0A-RI-RI-JANTU-RE-TAN0ANRO-SI-SOGTU-TIN0EGJANJANJA-JI-JI-GANTENGAGJANSAN0OGTINCU-CENSENCI-CU-GA-TA-GANGA-TANGA-SE-JIN0UNJONGE-SANCA-0U-RANTI-JI-REN0E-RA-0ANGI-CU-GANGI-JANGI-0AGCINTUNJUN0A-JI-TANCENRI-GAN0I-RI-SI-GAGJINRENTAGJI-JI-TANFU-RANJI-JI-TI-0U-GOGJINJU-JANJANCINCA-GU-0U-GU-JI-JU-JANCANGA-JE-SA-CAGGE-CAGCA-CU-SI-JANSANRU-RANTU-CU-JU-CE-TA-JANRANTON0A-0INGE-0UNCU-RI-JA-TU-TE-0OG0ANGO-0E-0O-RONGANJINRANTAGGONRUNTA-0A-JANTONTONGA-TU-JA-RENROGSO-GA-RENJU-RI-JINGANTON0ANGAGSA-GAGCANRENCI-TUNTO-SO-CA-0ANTA-JIN0ANFEG0U-SONTINJANSOGTANCAN0A-0E-RU-REN0INGE-TV-CINTENRI-RAGGU-CENSA-RANTANTIN0U-JI-0I-RA-JINRE-CA-SA-JU-SOGCA-CA-RU-GOGGU-GU-FEGJI-TAN0U-CEGCA-RANJINTI-TI-0I-0AN0EGTUNJANRI-GU-RU-JANTAG0E-0AN0U-GANCENRA-0ANGU-0U-0EGTANCA-JANCANTI-TI-CANRAN0UN0I-0U-FANSI-JANJE-SANCA-TA-JU-JI-TI-GU-JONGU-FEGRI-SI-JANRI-JU-GU-FU-SO-CI-RI-SI-RENTA-JI-RANJI-RO-JI-RANTE-TANTI-JA-GI-TV-TEN0ANSI-JE-JANCINTE-JI-TI-CA-CENGAN0U-0U-TA-JE-CA-JI-GANTANGO-RE-TUN0A-RO-CANFENFA-0AGTI-TONRA-TONTI-TA-TO-FU-JINCANJA-JA-RAGTONTA-GE-0O-JI-TI-CEGTINRENTU-JE-TI-JANCANRE-GUNSANJINJU-TUNTENJANSA-CENCO-GANRI-FU-FU-JU-CANGOGTUNCA-TANREN0AN0I-SI-SI-RI-COGTAGJANTI-SO-0A-TI-SI-CI-RI-SOGGI-CA-GE-CINCA-RENGANTINGU-TINCI-JANTANFANRENRE-0ANTANFU-GANGU-TI-0ANCI-TANTI-JI-SENGE-GANJANJINGA-0I-CO-RA-TA-TU-RANRANCENRAGTV-CU-TAGJU-CANJANFANGANTOGGO-CA-0U-RENGU-GE-CO-CU-CO-0E-CU-TANTANRO-RI-JANTA-CI-TI-CI-TO-GA-TA-0E-0OGRENJA-TA-0E-TANTA-0INGAGRU-TINTI-GA-JANGA-RA-TA-RENSE-RONTAN0ANRU-TA-TAGTE-GENSENTI-GA-0E-SO-TV-TI-GAGJANTANJINJU-0A-JANTO-CENTE-GE-GUNGU-GO-CEGJANTANSI-JE-GAGSI-0E-RA-SOGGAN0AGTOGJANFEGCEGCO-GE-JANTA-TI-0I-JA-CINCA-TANCANTO-0ONSU-JANTI-RANJE-CU-TU-TI-TANCU-SANJANTENGO-RO-0I-RA-CA-RONRENSO-RI-CI-SI-CO-RU-TV-JI-FU-TANGE-RENRENJI-SE-TANFU-RANGI-JA-GA-JI-CO-TE-GU-0ONJI-0ANCA-RENGU-TONTU-JU-RI-SI-0E-RI-GA-JI-TANCO-TI-GU-0U-JANTI-0U-CA-0ANCEGRUNGU-0E-SI-CEG0U-0A-JAN0INRE-TI-TA-JA-JI-0U-GU-TU-GANTE-TINJE-TI-RANTI-0OGGANGE-TANRA-CA-RU-JANJA-0A-0I-RI-TA-0U-SO-JANRA-RU-FEGGU-0EG0U-0U-TANTA-0I-GOGRAGTOGJA-SA-RI-CO-CANJI-GANCA-TO-0INRAGTON0INROGCANTAG0I-TANCI-TANJU-0I-SONJI-JONRUNCAN0A-TA-TOGGE-0U-JUNJU-0U-0I-RA-TA-RENJINCEGCANTANJA-GE-GENTANRENTANJANCA-RU-TI-CI-JU-TO-TA-CEGCA-TV-CANTANRI-RE-JANRU-CANCI-JU-JUNSUNJINTEGSI-RA-SI-GO-TA-TAN0OGTOGJANTOGCO-TE-TINTANTINTINGA-GI-0A-TANGANJI-GANJE-GE-0INGE-GAN0E-RANTE-CANSANGA-RU-CINGU-JANJI-JI-RAGGI-GE-CENFU-CI-RI-JANGA-JE-GONTOG0INRI-GANGU-GE-TI-0OGRANRA-JI-TINREN0OGJONJA-TA-RI-SI-JU-TINGO-JI-JA-0ANCOGRENRE-RA-0U-TI-RU-FU-JANJINJI-JI-0U-FEGGO-GO-0I-CI-TA-JAN0ANTANCENRUNRONTANFU-GI-GE-FU-SOG0U-0OGTOGJI-CANCA-JIN0A-CANCANCA-0ANJI-RI-TANCANRI-GANSA-CA-TANJI-JANRONRANRAGCA-CENGI-CANRANGO-CENRANTANCE-TI-TU-JU-FOG0INJINJA-RI-RU-0U-JI-TU-JI-JANRA-SI-GU-JONCO-TA-RENSE-GOGTI-SI-TA-JA-CANRI-GOGCI-JAN0ANJANREN0UNRI-GANCA-RA-JA-JINSE-JE-RU-RO-JANTO-CI-TANGON0ANJA-RENGI-GANGOGGOGFEGTI-CI-RI-SU-CE-TOGTU-TANGI-TANSANTENCO-TAGROG0U-0U-RONJI-TE-TV-RANRAN0I-CI-RONCANFANGE-TU-RU-SE-JI-RA-0EGCENROGSA-RONCENJINTA-JA-JI-RA-CI-TI-JANSO-JE-TANJI-JANCI-CA-TI-TA-JI-SI-SANTINSONSANGOGSANSI-JU-ROGJI-JANGENJI-0I-TINJI-RU-FEGJANCANGE-0I-CI-RI-JI-JI-0A-TA-FU-JU-JI-JU-TE-SI-SANTANRE-JANRI-TINGANROG0I-GU-SU-TO-JANCINRI-0ANRAGRENTU-TEGGUNCEGGU-TI-JU-GAGTANTA-CU-JA-JI-JU-TI-JUNRI-SO-TUNJONJE-SU-CE-CA-TA-JANFU-JANRI-FU-RANTI-TO-JA-CO-TAGGI-JA-CI-JANJANJI-JA-TANJI-RO-GAGRI-RI-TANCO-RI-JANTE-RAGRONJU-TO-SO-CANROGTE-CANJI-RU-JE-CU-FANSU-RU-TINRANTE-SANJE-RI-TA-CO-JI-CO-CI-GU-JE-RANGU-SI-GONSU-RI-SI-JINJIN0U-TI-0ENTINJI-CEGFEGRA-0IN0AGJANCAGRENJU-CA-TA-SI-GEN0U-RO-0O-CIN0ANTO-RI-SUNJANJU-TO-JU-ROGJONTAN0U-SANCOG0A-TI-CEGJIN0OGFANCA-CINTANTU-SU-FU-GOGTAGGI-JE-0EG0E-JI-JA-JANJUNGENTI-TANJANRI-TA-GUNRA-GANJI-JINTINSOGFEGGUNRANGU-TI-TANTA-RI-SI-FENTE-0E-JI-FU-GANCANSA-0A-JI-TA-GAN0A-TE-CA-JE-CANCIN0ONGI-RANSUNTI-TA-0ANTA-JA-CANJANJU-ROGGOGCEGJE-TOGGU-GU-TI-GOGGE-GE-CI-TOGJA-GANCINTU-CEGCA-0ANTANJA-0ANRI-JAN0ANTE-TA-0ONCA-GUNCA-RANTA-JI-SI-JI-JANJI-CINGANTE-CO-GI-CI-JI-JUNRU-CI-JI-0A-RE-TINTAGRU-0OGJA-0I-JU-TU-TI-JINSAN0ANFEN0OG0U-0ANJI-JI-GANRA-';
  const pyIndex = new Map();
  for (let i = 0; i < PY_CHARS.length; i++) pyIndex.set(PY_CHARS[i], i);

  const KANA_VOWEL = {};
  'あかさたなはまやらわがざだばぱぁゃ'.split('').forEach(c => KANA_VOWEL[c] = 'A');
  'いきしちにひみりぎじぢびぴぃ'.split('').forEach(c => KANA_VOWEL[c] = 'I');
  'うくすつぬふむゆるぐずづぶぷぅゅ'.split('').forEach(c => KANA_VOWEL[c] = 'U');
  'えけせてねへめれげぜでべぺぇ'.split('').forEach(c => KANA_VOWEL[c] = 'E');
  'おこそとのほもよろをごぞどぼぽぉょ'.split('').forEach(c => KANA_VOWEL[c] = 'O');
  const KANA_CLOSED = new Set('まみむめもばびぶべぼぱぴぷぺぽん'.split(''));

  // shape: [opacity, aperture 0..1, width scale]
  const SHAPES = {
    closed: [0, 0, 1],
    slit: [0.78, 0.34, 1.02],
    round: [0.92, 0.55, 0.7],
    roundSmall: [0.9, 0.42, 0.62],
    wide: [0.86, 0.5, 1.14],
    open: [1, 1, 1.05],
    mid: [0.96, 0.76, 1],
    taper: [0.7, 0.4, 0.92],
    micro: [0.18, 0.3, 0.98]
  };
  function vowelShape(v) {
    if (v === 'A') return SHAPES.open;
    if (v === 'O' || v === 'U') return SHAPES.round;
    if (v === 'V') return SHAPES.roundSmall;
    if (v === 'I' || v === 'E') return SHAPES.wide;
    return SHAPES.mid;
  }
  function onsetShape(o, vowel) {
    if (o === 'C') return SHAPES.closed;          // b/p/m: lips meet first
    if (o === 'F' || o === 'S') return SHAPES.slit;
    if (o === 'J') return SHAPES.wide;
    if (o === 'R') return SHAPES.roundSmall;
    return null; // T/G/0 go straight to the vowel shape
  }

  /* Build the whole-sentence timeline up front.
     Returns {events:[{t,shape}], duration} with t in ms from sentence
     start (audio time); scheduling subtracts LEAD_MS. */
  function buildTimeline(text, totalMs) {
    const raw = String(text || '').replace(/\[[^\]]*\]/g, '').replace(/[（(][^）)]*[）)]/g, '');
    const units = []; // {weight, onset, vowel, coda, pause}
    let i = 0;
    while (i < raw.length) {
      const ch = raw[i];
      if (/[，。！？!?；;：:、…·\n]/.test(ch)) {
        let w = /[。！？!?]/.test(ch) ? 0.95 : ch === '…' ? 1.1 : 0.55;
        if (ch === '\n') w = 0.8;
        units.push({ weight: w, pause: true });
        i++; continue;
      }
      if (/\s/.test(ch)) { i++; continue; }
      const py = pyIndex.get(ch);
      if (py != null) {
        units.push({ weight: 1, onset: PY_CODES[py * 3], vowel: PY_CODES[py * 3 + 1], coda: PY_CODES[py * 3 + 2] });
        i++; continue;
      }
      if (/[぀-ヿ]/.test(ch)) {
        const kata = ch >= 'ァ' && ch <= 'ヶ' ? String.fromCharCode(ch.charCodeAt(0) - 0x60) : ch;
        if (kata === 'っ') { units.push({ weight: 0.45, pause: true }); i++; continue; }
        if (kata === 'ー') { units.push({ weight: 0.7, onset: '0', vowel: units.length ? units[units.length - 1].vowel || 'A' : 'A', coda: '-' }); i++; continue; }
        units.push({
          weight: 0.9,
          onset: KANA_CLOSED.has(kata) ? 'C' : '0',
          vowel: KANA_VOWEL[kata] || 'A', coda: kata === 'ん' ? 'N' : '-'
        });
        i++; continue;
      }
      if (/[A-Za-z]/.test(ch)) {
        let j = i; while (j < raw.length && /[A-Za-z']/.test(raw[j])) j++;
        const word = raw.slice(i, j).toLowerCase();
        const closed = /^[bmp]/.test(word);
        const v = /[a]/.test(word) ? 'A' : /[ou]/.test(word) ? 'O' : /[iey]/.test(word) ? 'I' : 'E';
        units.push({ weight: Math.max(1, Math.ceil(word.length / 3)), onset: closed ? 'C' : '0', vowel: v, coda: /[mn]$/.test(word) ? 'N' : '-' });
        i = j; continue;
      }
      if (/[0-9]/.test(ch)) { units.push({ weight: 1, onset: '0', vowel: 'A', coda: '-' }); i++; continue; }
      i++;
    }
    if (!units.length) return { events: [], duration: 0 };
    const weightSum = units.reduce((a, u) => a + u.weight, 0);
    let unit = totalMs ? totalMs / weightSum : 195;
    unit = Math.max(95, Math.min(330, unit));
    const events = [];
    let t = 0;
    for (const u of units) {
      const dur = u.weight * unit;
      if (u.pause) {
        events.push({ t, shape: SHAPES.closed });
      } else {
        const on = onsetShape(u.onset, u.vowel);
        const onsetDur = on ? Math.min(62, dur * 0.32) : 0;
        if (on) events.push({ t, shape: on });
        events.push({ t: t + onsetDur, shape: vowelShape(u.vowel) });
        if (u.coda === 'N') events.push({ t: t + dur * 0.74, shape: SHAPES.taper });
        else if (u.coda === 'G') events.push({ t: t + dur * 0.76, shape: u.vowel === 'A' ? SHAPES.wide : SHAPES.roundSmall });
      }
      t += dur;
    }
    events.push({ t, shape: SHAPES.closed });
    return { events, duration: t };
  }

  function derive(src) {
    const s = String(src || '');
    if (!s || /(_say|-say)\.webp($|\?)/.test(s)) return null;
    let m = s.match(/(load|zuo|lin)-ny([123])-normal\.webp/);
    if (m) return { say: s.replace('-normal.webp', '-say.webp'), clip: NY_CLIP[m[1] + '-ny' + m[2]] };
    m = s.match(/outfits\/(load|zj|lc)\/([^/]+)\/[^/]+\.webp/);
    if (m) return { say: s.replace(/\/[^/]+\.webp/, '/normal_say.webp'), clip: LOW_CLIP[m[1]] };
    m = s.match(/sprites\/(load|zj|lc)_[^/]+\.webp/);
    if (m) return { say: s.replace(/\/[^/]+\.webp/, '/' + m[1] + '_normal_say.webp'), clip: LOW_CLIP[m[1]] };
    m = s.match(/full\/(load|zj|lc)_[^/]+\.webp/);
    if (m) return { say: s.replace(/\.webp/, '_say.webp'), clip: [46.0, 40.0, 47.0, 40.0] };
    m = s.match(/assets\/chars\/(load|zuo|lin)[^/]*\/[^/]+\.webp/);
    if (m) return { say: s.replace(/\.webp/, '_say.webp'), clip: HI_CLIP[m[1]] };
    return null;
  }

  const active = new WeakMap();

  function place(img, overlay) {
    // build85 all scenes: overlay must exactly cover the rendered image
    // content (not the letterboxed element box), share the sprite's
    // transform, and be positioned in the same offsetParent space.
    const parent = img.parentElement;
    if (parent && getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
    const cs = getComputedStyle(img);
    let x = img.offsetLeft, y = img.offsetTop, w = img.offsetWidth, h = img.offsetHeight;
    const nw = img.naturalWidth, nh = img.naturalHeight;
    if (nw && nh && w && h && cs.objectFit !== 'fill') {
      const scale = cs.objectFit === 'cover' ? Math.max(w / nw, h / nh)
        : cs.objectFit === 'none' ? 1 : Math.min(w / nw, h / nh);
      const cw = nw * scale, ch = nh * scale;
      const pos = (cs.objectPosition || '50% 50%').split(/\s+/);
      const frac = (tok, horiz) => tok == null ? 0.5
        : tok.endsWith('%') ? parseFloat(tok) / 100
        : tok === 'left' || tok === 'top' ? 0
        : tok === 'right' || tok === 'bottom' ? 1 : 0.5;
      x += (w - cw) * frac(pos[0], true);
      y += (h - ch) * frac(pos[1], false);
      w = cw; h = ch;
    }
    overlay.style.left = x + 'px';
    overlay.style.top = y + 'px';
    overlay.style.width = w + 'px';
    overlay.style.height = h + 'px';
    overlay.style.transform = cs.transform;
    overlay.style.transformOrigin = cs.transformOrigin;
    overlay.style.objectFit = 'fill';
    overlay.style.objectPosition = '50% 50%';
    overlay.style.borderRadius = cs.borderRadius;
    const z = parseInt(cs.zIndex, 10);
    overlay.style.zIndex = String((Number.isFinite(z) ? z : 0) + 1);
  }

  function applyShape(st, shape) {
    const [opacity, aperture, width] = shape;
    const [t, r, b, l] = st.clip;
    const bandH = 100 - t - b;
    const shrinkH = (1 - aperture) * bandH / 2;
    const bandW = 100 - l - r;
    const shrinkW = (1 - width) * bandW / 2;
    const clip = `inset(${t + shrinkH}% ${Math.max(0, r + shrinkW)}% ${b + shrinkH}% ${Math.max(0, l + shrinkW)}%)`;
    st.overlay.style.clipPath = clip;
    st.overlay.style.webkitClipPath = clip;
    // build85: say-frames are regenerated whole images, a hard rectangular
    // clip shows a seam strip across the face. Feather the patch with an
    // elliptical mask centred on the mouth so only lips blend in.
    const cx = l + bandW / 2, cy = t + bandH / 2;
    const mask = `radial-gradient(ellipse ${Math.max(3, bandW * 0.58)}% ${Math.max(1.6, bandH * 0.58)}% at ${cx}% ${cy}%, black 34%, transparent 100%)`;
    st.overlay.style.maskImage = mask;
    st.overlay.style.webkitMaskImage = mask;
    st.overlay.style.opacity = String(opacity);
    if (opacity > 0.3) st.img.setAttribute('data-lip-open', '1');
    else st.img.removeAttribute('data-lip-open');
  }

  function clearTimers(st) {
    st.timers.forEach(clearTimeout);
    st.timers = [];
    if (st.raf) cancelAnimationFrame(st.raf);
    st.raf = null;
  }

  function stop(img) {
    const st = img && active.get(img);
    if (!st) return;
    active.delete(img);
    clearTimers(st);
    st.observer && st.observer.disconnect();
    st.overlay.remove();
    img.removeAttribute('data-lip-open');
    img.style.removeProperty('--lip-sway');
    if (st.savedTransform != null) img.style.transform = st.savedTransform;
  }

  /* Idle liveliness: slow breathing sway shared by sprite + overlay,
     occasional micro lip part / lip press, never a frozen statue. */
  function enterIdle(img, st) {
    if (active.get(img) !== st) return;
    st.mode = 'idle';
    applyShape(st, SHAPES.closed);
    const reduced = st.reduced;
    const rand = (a, b) => a + Math.random() * (b - a);
    const micro = () => {
      if (active.get(img) !== st || st.mode !== 'idle') return;
      if (img.offsetParent) {
        if (Math.random() < 0.72) {
          applyShape(st, SHAPES.micro);
          st.timers.push(setTimeout(() => { if (st.mode === 'idle') applyShape(st, SHAPES.closed); }, rand(120, 210)));
        } else {
          // lip press: a tiny thoughtful purse, then release
          applyShape(st, [0.32, 0.22, 0.94]);
          st.timers.push(setTimeout(() => { if (st.mode === 'idle') applyShape(st, SHAPES.closed); }, rand(260, 420)));
        }
      }
      st.timers.push(setTimeout(micro, reduced ? rand(4200, 7000) : rand(2200, 4800)));
    };
    st.timers.push(setTimeout(micro, rand(900, 2200)));
    if (!reduced && st.savedTransform != null) {
      const t0 = performance.now() + Math.random() * 4000;
      const sway = (now) => {
        if (active.get(img) !== st || st.mode !== 'idle') return;
        if (img.offsetParent) {
          const s = (now - t0) / 1000;
          const dy = Math.sin(s * 1.15) * 0.6;          // breathing
          const rot = 0;          // slow head drift
          const tf = `translateY(${dy.toFixed(2)}px) rotate(${rot.toFixed(3)}deg)`;
          // build85: never overwrite the sprite's centering transform;
          // sway only via CSS var consumed by v85-fix.css, mouth follows
          // through place() copying the computed transform.
          img.style.setProperty('--lip-sway', tf);
          place(img, st.overlay);
        }
        st.raf = requestAnimationFrame(sway);
      };
      st.raf = requestAnimationFrame(sway);
    }
  }

  function start(img, opts = {}) {
    if (!img || !img.parentElement) return false;
    stop(img);
    const info = opts.say ? { say: opts.say, clip: opts.clip || HI_CLIP[opts.character] || [16, 46, 82, 46] }
      : derive(img.getAttribute('src') || img.src);
    if (!info || !info.say) return false;
    const overlay = document.createElement('img');
    overlay.className = 'v81-lip-overlay';
    overlay.alt = '';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.style.cssText = 'position:absolute;pointer-events:none;opacity:0;transition:opacity 42ms linear,clip-path 42ms linear,-webkit-clip-path 42ms linear;will-change:opacity,clip-path;';
    img.parentElement.appendChild(overlay);
    const st = {
      img, overlay, clip: info.clip.slice(), timers: [], raf: null, mode: 'speak',
      reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
      savedTransform: img.style.transform || '',
      observer: null
    };
    overlay.onerror = () => stop(img);
    overlay.src = info.say;
    active.set(img, st);
    place(img, overlay);
    applyShape(st, SHAPES.closed);
    st.observer = new MutationObserver(() => {
      const next = derive(img.getAttribute('src') || '');
      if (!next) { stop(img); return; }
      st.clip = next.clip.slice();
      overlay.src = next.say;
      place(img, overlay);
    });
    st.observer.observe(img, { attributes: true, attributeFilter: ['src'] });

    const lead = opts.leadMs != null ? opts.leadMs : LEAD_MS;
    const finish = () => {
      if (active.get(img) !== st) return;
      if (opts.idle === false) stop(img);
      else enterIdle(img, st);
    };

    if (opts.text) {
      // Whole sentence planned up front; every viseme fires lead ms
      // before its sound so lips pre-shape (closed for b/p/m) in time.
      const tl = buildTimeline(opts.text, opts.ms || 0);
      if (tl.events.length) {
        let prevT = null, prevAt = 0;
        for (const ev of tl.events) {
          // shift earlier by lead, but never crush the first closure:
          // keep at least half the original gap between early events
          let at = Math.max(0, ev.t - lead);
          if (prevT != null) at = Math.max(at, prevAt + Math.min(42, (ev.t - prevT) / 2));
          prevT = ev.t; prevAt = at;
          st.timers.push(setTimeout(() => {
            if (active.get(img) === st && st.mode === 'speak') { place(img, overlay); applyShape(st, ev.shape); }
          }, at));
        }
        st.timers.push(setTimeout(finish, Math.max(0, tl.duration - lead) + 90));
        return true;
      }
    }
    if (opts.ms) {
      // No text but known duration: generic syllable stream with real
      // lip closures sprinkled in, still leading by lead ms.
      const shapes = [SHAPES.open, SHAPES.wide, SHAPES.round, SHAPES.mid, SHAPES.slit, SHAPES.wide, SHAPES.open];
      let t = 0, k = 0;
      while (t < opts.ms) {
        const closedBeat = k > 0 && k % 5 === 3;
        const shape = closedBeat ? SHAPES.closed : shapes[k % shapes.length];
        const at = Math.max(0, t - lead);
        st.timers.push(setTimeout(((s) => () => {
          if (active.get(img) === st && st.mode === 'speak') { place(img, overlay); applyShape(st, s); }
        })(shape), at));
        t += closedBeat ? 95 : 150 + (k % 3) * 28;
        k++;
      }
      st.timers.push(setTimeout(finish, Math.max(0, opts.ms - lead) + 90));
      return true;
    }
    // Unknown duration (voice playback): loop until stop(), with
    // closure beats and breath pauses instead of pure random flapping.
    const shapes = [SHAPES.open, SHAPES.wide, SHAPES.mid, SHAPES.round, SHAPES.slit, SHAPES.wide, SHAPES.open, SHAPES.roundSmall];
    let k = Math.floor(Math.random() * shapes.length);
    const tick = () => {
      if (active.get(img) !== st || st.mode !== 'speak') return;
      place(img, overlay);
      const phase = k % 11;
      if (phase === 4) { applyShape(st, SHAPES.closed); k++; st.timers.push(setTimeout(tick, 105)); return; }
      if (phase === 10) { applyShape(st, SHAPES.closed); k++; st.timers.push(setTimeout(tick, 300)); return; }
      applyShape(st, shapes[k % shapes.length]);
      k++;
      st.timers.push(setTimeout(tick, st.reduced ? 260 : 138 + (k % 3) * 24));
    };
    tick();
    return true;
  }

  function pulse(img, ms, opts = {}) { return start(img, { ...opts, ms: ms || 1600 }); }
  function idle(img, opts = {}) {
    if (!img) return false;
    const st = active.get(img);
    if (st) { clearTimers(st); enterIdle(img, st); return true; }
    const ok = start(img, { ...opts, ms: 1 });
    return ok;
  }
  window.NaturalLip = Object.freeze({ start, stop, pulse, idle, derive, buildTimeline, LEAD_MS });
})();

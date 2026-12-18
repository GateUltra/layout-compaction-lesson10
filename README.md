# Layout Compaction 10 · 可压缩的芯片城市

[中文课堂](https://gateultra.github.io/layout-compaction-lesson10/?lang=zh) · [English lesson](https://gateultra.github.io/layout-compaction-lesson10/?lang=en) · [动手练习](https://gateultra.github.io/layout-compaction-lesson10/?lang=zh&view=practice) · [三关挑战](https://gateultra.github.io/layout-compaction-lesson10/?lang=zh&view=challenge) · [专家关](https://gateultra.github.io/layout-compaction-lesson10/?lang=zh&view=challenge&case=3)

在横向、纵向推挤模块时，观察导线怎样跟随引脚，哪些间距决定压缩极限。最终关要在 720 种排法里找到同时满足面积、总线长和单线长度上限的布局。

## 本地播放

双击 START_PREVIEW.cmd，或执行 `python serve_site.py` 并打开打印出的本地网址。也可以直接打开 site/index.html。播放所需的配音、字幕、图形和字体都在 site 内，无需联网。网址加 ?lang=zh 可直达中文界面。

默认采用角色配音。字幕和音轨可单独选择。拖动时间线或选择章节可以跳转。开启互动暂停时，三次操作成功后会听到相应角色的反馈，随后自动返回正片。随时可跳过。片尾可选择重看、练习或挑战。笔记仅存当前浏览器。人物与台词为教学创作，声音来自合成配音。

[教师课程实验](https://yongfu-li.github.io/eda-learning/courses/learn_compaction/labs/sequential-compact/) · [课程示例及规则来源](https://github.com/yongfu-li/eda-learning/tree/main/courses/learn_compaction/module03-05-sequential-compact) by Yongfu Li / eda-learning · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。本地版改编了示例几何数据，另行实现视图、配音、练习和挑战判定。挑战使用简化模型，命令面板仅解读列出的教学命令。正式检查请使用课程工具。

site/lab.js 包含本课的几何模型与绘制逻辑。site/studio.js 负责播放器和互动。production 中的讲稿、音色配置和时间戳用于复查，使用 edge-tts 7.3.1 在线重新录制需显式运行 `python production/voice.py --online`，再用装有 NumPy 和 FFmpeg 的 Python 执行 `python production/mix.py`。字体授权见 site/fonts。

## 演示与配音
首次打开为英文角色音轨。诺伊斯（Andrew，美式男声）→ 达默（Thomas，英式男声）→ 诺伊斯。普通话为云希和云健。
角色使用通用合成音色。播放器上的 Cast 可改为全英式、全美式、印度英语或普通话。CC 提供中英德西法日韩七种正片字幕及关闭，其他五种语言为精简译文。操作目标随中英文界面切换。导师提示和点评也支持七种字幕，可独立关闭。小数秒按播放器显示截取。操作停留及反馈不计入正片。

| 音轨 | 角色音色 | 1× 音源时长 | 1× 操作节点 |
|---|---|---|---|
| cast | en-US-Andrew / en-GB-Thomas | 4:04 | 1:09、1:56、2:48 |
| zh | zh-CN-Yunxi / zh-CN-Yunjian | 4:13 | 1:11、2:01、2:55 |
| us | en-US-Andrew / en-US-Brian | 4:04 | 1:12、2:00、2:48 |
| gb | en-GB-Ryan / en-GB-Thomas | 4:07 | 1:11、1:59、2:51 |
| ind | en-IN-Prabhat / en-IN-Prabhat | 4:04 | 1:11、1:59、2:48 |

直接在地址后加 ?lang=zh&view=challenge、?view=practice、?view=end 或 ?t=136。三次操作的入口为 ?try=x、?try=y、?try=wire。命令台支持 Tab 补全，回车执行，浏览器不调用系统命令。

## 讲师参考
从 A、B、C 的固定尺寸出发，改变横坐标、纵坐标，再调 W 的端点。主课实验中 W 在纵向压缩时固定在 y = 7。两条短引线用于示意连接，计入包围盒的是三个模块和 W。面积按包围盒计算，芯片外框始终是 24 × 10。初始为 20 × 6，横向压缩后为 14 × 6，最后为 14 × 7。教学报告的 final_width 为 14、legal 和 improved 均为 true，面积节省 18.3%。

## V4 · 芯片城市工坊

正片和导师点评都用原始录音重新混制。新版的 1× 相当于 V3 的 1.25×，播放器启动后实际以 1× 播放。中文正片约 4 分 13 秒，英文角色版约 4 分 04 秒。其他倍速以这版录音为基准。章节、讲稿和操作节点采用同一套时间轴。网址中的 ?t= 参数以新版音频的秒数定位。换算旧版的音频秒数时乘以 0.8。

从开场播放，观察车流、街道和三栋楼怎样变成布线与 A、B、C。用时间条回看同一刻，动画也会回到相同的位置。结课前的镜头保留压紧后的三座模块及最后的包围盒。

- 加上 ?lang=zh&view=end 可直达片尾。镜头沿铜制走线穿过芯片，裸片和核心依次落位。点击「试试更难的」后，画面推入核心，三个街区从芯片上升起。最终关用 720 种布局和 1 个解开场，八个模块就位后显示七条连线。
- 进入片尾、工坊或专家关时，入场动画自动播放一次。切到后台时动画暂停，回来后继续。右上角可以暂停、跳过或重播入场，讲解进度和解题记录保持不变。开启「减少动态效果」时，入场播完后背景保持静止。
- 从侧栏的「芯片城市工坊」或片尾的「试试更难的」进入。加上 ?lang=zh&view=challenge 可直接观看入场。再加 &case=1、&case=2 或 &case=3 可直达某关。
- 每次从课堂或练习进入工坊，默认从第 01 关开始。「本轮进度」只统计这次通过的关卡，三关全部验收后显示通关报告入口。右侧可自由选关，同一轮切换会保留各关的操作，跳关后会引导补做未通过的关卡。
- 「曾通过」来自此浏览器的历史记录。离开工坊、重新进入或重做单关都会保留这项记录。通关记录与笔记按站点地址保存，切换不同本地端口时记录不共享。
- 操作时，CC 管理导师字幕。关闭后仍显示操作目标与判定。可点「重听导师」重新播放。若直接用深链接打开时浏览器阻止自动播放，点一下该按钮即可开始。普通话、角色配音、英式、美式和印度英语都使用本地音频。
- 第一关「街道限位」可拖动金色墙或逐档左推。三处间距都有下限，观察总宽为何停在 16。
- 第二关「双向竞赛」使用独立的六模块街区。先选一个压缩方向，再压另一轴，最后让 W 的端点贴齐最右边缘。点击「复原街区」保留成绩、复原布局，换个顺序重试。「重置」会清除本次两轮数据。两个方向得到的面积分别是 104、126。命令台支持 compact x、compact y、fit_wire、restart 和 verify。
- 用 ?lang=zh&view=challenge&case=3 直接进入最终关。八个模块、七条线按照开局的排法组装，点「接管版图」开始。首次入场后，在同一页面内切回正在进行的关卡可以继续操作。
- 第三关「七条关键线」允许点击两块交换、直接拖放，或用 swap B C、undo、verify。A、H 占据首尾槽位。两排会自动靠左压紧，所有模块高 3，横纵留空各 1。模块两两之间的估算线长为中心坐标的横向差绝对值加纵向差绝对值。点选下方网络可查端点与长度。示意高亮线只帮助定位，不代表详细布线。面积上限 119，总线长上限 42，每条线长上限 7。三项都要通过。提交时独立复算。
- 第三关可先点「请导师提示」找出超限的排或线，也可以先选中一条线再请导师分析。点选超限线时，版图下方会列出该线的分段长度、超限量和端点建议，导师配音讲解当前的测量方法。进一步点击「详细提示」，留意版图上高亮的两个模块和下方的三项数值预测。自行交换后，导师会点评结果，再次请求提示会按当前布局重新计算。三个指标都合规后还需点击「提交验收」。
- 片尾「练习」仍有四个基础操作。进阶工坊与练习均可通过「回课堂」返回。模型用于学习几何约束，不包含实际工艺、时序和布线签核。

### 维护

新增 site/city.js 绘制城市与硅片，site/district.js 管理关卡、可视化和独立验收，site/district.css 补充版式，site/shots.js、site/impact.js 和 site/impact.css 负责三段入场动画和后续动效，site/tutor.js 根据当前排法计算诊断及交换建议，site/language.js 补充反馈字幕。site/voices.js 记录新增语音和字幕的映射，文本位于 production/mentor.txt 和 production/guidance.txt。七条线的端点建议位于 production/traces.txt，仅在版图上显示。跨排提示截取已有配音的第二句。需要重录这些提示时，在安装上述依赖的环境中运行 `python production/audio.py --online`，该命令会将提示文本提交至在线 TTS。production/tempo.py 使用 FFmpeg 从原始语音生成新母带，production/mix.py 同步写入 1× 的时间轴。正常观看时不需要执行任何制作脚本。

## 关卡验证

用 Node.js 执行 `node production/roundcheck.js` 检查重进和跳关，再执行 `node production/advicecheck.js` 检查专家关的排法和提示。

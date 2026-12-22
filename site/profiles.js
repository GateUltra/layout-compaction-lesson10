// Keys match the English names in Lab.names. Biographies and lesson prompts are separate.
const mentorProfiles = {
  'Robert Noyce': {
    years: '1927–1990',
    field: ['United States · Semiconductor pioneer', '美国 · 半导体先驱'],
    brief: [
      'Noyce helped put a whole circuit on one piece of silicon. He co-founded Fairchild Semiconductor and Intel.',
      '诺伊斯是仙童半导体和英特尔的联合创始人之一。他让工程师能够把一整套电路做在同一片硅上。'
    ],
    history: [
      'In 1959, Noyce built on Jean Hoerni’s planar process at Fairchild. He proposed running thin aluminium lines over a protective layer of silicon dioxide to connect devices on the chip. The wiring itself could now be made on the wafer.',
      '1959 年，诺伊斯在仙童半导体沿用让·赫尔尼的平面工艺，提出在硅片表面的二氧化硅保护层上铺设铝线，把晶体管等器件连起来。这样一来，连线也能直接做在硅片上。'
    ],
    lesson: [
      'Push the right boundary in. Which part of the chip city shrinks? The blocks keep their size. Measure the outer rectangle before and after to see how much empty space you recovered.',
      '向左推右边界，看看这座芯片城市的哪一部分变小了。每座楼的尺寸都没变。比较推挤前后最外圈矩形的面积，就能算出省下了多少空地。'
    ],
    sources: [
      {title:['Robert Noyce · Inventor profile','诺伊斯的发明家生平'], publisher:['National Inventors Hall of Fame','美国国家发明家名人堂'], url:'https://www.invent.org/inductees/robert-n-noyce'},
      {title:['The monolithic circuit, 1959','1959 年的单片集成电路构想'], publisher:['Computer History Museum','计算机历史博物馆'], url:'https://www.computerhistory.org/siliconengine/practical-monolithic-integrated-circuit-concept-patented/'}
    ]
  },
  'Geoffrey Dummer': {
    years: '1909–2002',
    field: ['United Kingdom · Electronics engineer', '英国 · 电子工程师'],
    brief: [
      'Dummer worked on radar electronics. His search for more reliable equipment led him to imagine an entire circuit built as one solid block.',
      '达默是一名从事雷达研究的电子工程师。为了让设备更可靠，他设想把整个电路做成一个固体器件。'
    ],
    history: [
      'Every connection between separate parts was a possible point of failure. In 1952, Dummer publicly proposed making the parts of a circuit together in one block of semiconductor material. Working integrated circuits came several years later.',
      '分立元件之间的每个接点都有可能出故障。1952 年，达默在一次学术会议上提出，把电路的各个元件集成在同一块半导体材料中。又过了几年，能实际工作的集成电路才问世。'
    ],
    lesson: [
      'Watch the amber wire W as the blocks slide together. If its end still sticks out, the footprint stays wide. Bring it back to the edge of the blocks, then check the minimum gap.',
      '把模块推近时，盯住琥珀色的导线 W。只要线头还伸在外面，版图就会被它撑宽。把线头拉回模块边界，再检查相邻模块之间的最小间距。'
    ],
    sources: [
      {title:['Geoffrey Dummer · Portrait','达默的肖像与简介'], publisher:['Computer History Museum','计算机历史博物馆'], url:'https://www.computerhistory.org/revolution/digital-logic/12/276/1410'},
      {title:['The proposal of 5 May 1952','1952 年 5 月的集成电路提案'], publisher:['Computer History Museum','计算机历史博物馆'], url:'https://www.computerhistory.org/tdih/may/5/'}
    ]
  }
}

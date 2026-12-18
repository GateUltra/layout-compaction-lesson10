'use strict'
const ccMore={
 x:['14 breit, 30 Prozent gespart.','Ancho 14, ahorro del 30 por ciento.','Largeur 14, gain de 30 pour cent.','幅14、面積を30％節約しました。','너비 14, 면적 30% 절감입니다.'],
 short:['Weiter nach links, bis beide Abstände eins sind.','Sigue a la izquierda hasta que ambos huecos midan uno.','Continuez à gauche jusqu’à deux écarts de un.','両方の隙間が1になるまで左へ。','두 간격이 1이 될 때까지 미세요.'],
 y:['Die Zellen sind ausgerichtet. Beachten Sie den Draht.','Las bases coinciden. Observa el cable.','Les bases sont alignées. Regardez le fil.','底辺が揃いました。配線を見てみましょう。','밑변이 맞았습니다. 배선을 보세요.'],
 down:['Alle drei Gebäude auf die Grundlinie ziehen.','Baja los tres edificios a la misma base.','Alignez les trois bâtiments sur la base.','三つの底辺を基準線へ。','세 건물을 모두 기준선까지 내리세요.'],
 wire:['Der Draht überspannt jetzt alle Zellen.','El cable cubre todas las celdas.','Le fil couvre toutes les cellules.','配線が全セルをカバーしました。','배선이 모든 셀을 덮습니다.'],
 end:['Der Draht muss am rechten Rand von C enden.','El cable debe llegar al extremo derecho de C.','Le fil doit arriver au bord droit de C.','Cの右端まで配線を延ばします。','선을 C의 오른쪽 끝까지 당기세요.'],
 stop:['Stopp. Eine Einheit muss frei bleiben.','Alto. Deja una unidad libre.','Arrêtez-vous. Gardez une unité d’écart.','ここで停止。間隔を1残します。','멈추세요. 한 칸은 남겨야 합니다.'],
 pass:['Beide Prüfungen bestanden, etwa 18 Prozent gespart.','Ambas pruebas superadas, ahorro de casi el 18 por ciento.','Deux tests réussis, environ 18 pour cent gagnés.','両方の検査に合格し、約18％節約しました。','두 검사 모두 통과했습니다. 약 18% 절감했습니다.'],
 win:['Kleiner, zulässig und korrekt verdrahtet.','Plano más compacto y cable alineado.','Plan plus compact et fil aligné.','小さい案が合格です。','더 작은 배치가 통과했습니다.']
}
function attachMentors(){
 Object.assign(course.replies,workshopVoices.replies)
 for(const [v,data] of Object.entries(workshopVoices.audio))Object.assign(course.tracks[v].msg,data)
 for(const [id,r] of Object.entries(course.replies)){
  if(r.lines.length===7)continue
  if(id[0]==='a'){
   const x=id.slice(1)
   r.lines.push(x+' % gespart','Ahorro '+x+' %','Gain de '+x+' %',x+'% 節約',x+'% 절감')
  }else r.lines.push(...ccMore[id])
 }
}
attachMentors()

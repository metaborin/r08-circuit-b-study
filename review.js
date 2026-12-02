(() => {
  'use strict';

  const sections = [
  {
    "title": "コンデンサと磁界の基本",
    "lead": "用語の意味を、回路や磁石で起きていることと結び付けて確認しよう。",
    "items": [
      {
        "label": "(1)",
        "title": "並列で等しくなる量",
        "explanation": "並列では、各コンデンサの両端がそれぞれ同じ二つの点につながる。どの枝にも同じ電圧が加わり、同じ電圧なら静電容量が大きいほど多くの電荷を蓄える。",
        "formula": "V₁ = V₂,　Q = CV",
        "answer": "イ　端子電圧"
      },
      {
        "label": "(2)",
        "title": "直列で大きな電圧がかかる側",
        "explanation": "はじめに電荷を蓄えていないコンデンサを直列につないで充電すると、それぞれに蓄えられる電荷の大きさは等しい。同じ電荷を静電容量で割るので、静電容量が小さい側ほど端子電圧が大きくなる。",
        "formula": "V = \\frac{Q}{C}",
        "answer": "ウ　大きくなる"
      },
      {
        "label": "(3)",
        "title": "結晶を押したときに現れる電荷",
        "explanation": "水晶などに力を加えて結晶をひずませると、表面に電荷が現れる。力による変形をきっかけに電荷が生じるのが圧電効果。",
        "answer": "エ　圧電効果"
      },
      {
        "label": "(4)",
        "title": "誘電体で熱になるエネルギー",
        "explanation": "電界の向きを繰り返し変えると、誘電体の分極も変化する。ヒステリシス曲線が囲む面積は、電界の一周期で熱として失われる単位体積当たりのエネルギーに対応する。",
        "answer": "ア　誘電損"
      },
      {
        "label": "(5)",
        "title": "二つの磁極の間に働く力",
        "explanation": "向かい合う二つの極の名前を確かめよう。同じ種類の極は反発し、異なる種類の極は引き合う。",
        "answer": "イ　反発力"
      },
      {
        "label": "(6)",
        "title": "磁石の外側の磁力線",
        "explanation": "方位磁針のN極が向く方向をたどると、磁石の外側ではN極から離れ、S極へ近づく。磁力線に付ける矢印もこの向きになる。",
        "answer": "ア　N極からS極へ"
      },
      {
        "label": "(7)",
        "title": "鉄片が磁石に引き付けられる理由",
        "explanation": "磁石を鉄片に近づけると、近い側に磁石と異なる種類の極が現れ、鉄片は引き付けられる。このように、外からの磁界によって物体に磁気が現れる現象を磁気誘導という。",
        "answer": "ウ　磁気誘導"
      },
      {
        "label": "(8)",
        "title": "磁極の強さの単位",
        "explanation": "教科書では磁極の強さを m で表し、単位にはウェーバを使う。磁界の強さ H はアンペア毎メートル、磁極に働く力 F はニュートンと、量によって単位が変わる。",
        "answer": "エ　Wb（ウェーバ）"
      },
      {
        "label": "(9)",
        "title": "電流と磁界を右手で対応させる",
        "explanation": "右手の親指をまっすぐな導線の電流に向けて握ると、残りの指が導線を囲む向きに磁界ができる。右ねじで考えれば、親指がねじの進む向き、残りの指がねじを回す向きに当たる。",
        "answer": "イ　右ねじを回す向き"
      },
      {
        "label": "(10)",
        "title": "距離の変化と磁力の倍率",
        "explanation": "磁極の強さが同じ条件では、磁力の大きさは距離の二乗に反比例する。距離を何倍にしたかを二乗し、その逆数を元の力に掛けよう。",
        "formula": "F ∝ \\frac{1}{r²}",
        "calculation": "F′ = \\frac{1}{2²} × F = \\frac{1}{4} × F",
        "answer": "エ　\\frac{1}{4}倍"
      }
    ]
  },
  {
    "title": "コンデンサの接続・電荷・電圧",
    "lead": "図の配線を指でたどり、並列のまとまりから一つにしていこう。",
    "items": [
      {
        "label": "(1)",
        "title": "並列の合成静電容量",
        "explanation": "並列では両端の電圧が等しく、全体が蓄える電荷は各枝の電荷の和になる。そこで静電容量も足し合わせる。計算後、合成した値がどの枝の容量よりも大きいことを確かめよう。",
        "formula": "C = C₁ + C₂",
        "calculation": "C = 20 + 30 = 50 μF",
        "answer": "50 μF"
      },
      {
        "label": "(2)",
        "title": "一つの枝に蓄えられる電荷",
        "explanation": "求める枝のコンデンサだけに注目し、その枝の静電容量に端子電圧を掛ける。並列の各枝には電源電圧がそのまま加わる。容量をマイクロファラドで入れると電荷はマイクロクーロンで求まる。",
        "formula": "Q₁ = C₁V",
        "calculation": "Q₁ = 20 μF × 10 V = 200 μC",
        "answer": "200 μC"
      },
      {
        "label": "(3)",
        "title": "並列部分をまとめてから直列を計算",
        "explanation": "両端が同じ二点につながるコンデンサを見つけ、容量を足して一つに置き換える。これを残りのコンデンサと直列につないだ回路として、積を和で割る。直列の合成値は、直列を構成するどちらの容量よりも小さくなる。",
        "formula": "Cₚ = C₂ + C₃,　C = \\frac{C₁ × Cₚ}{C₁ + Cₚ}",
        "calculation": "Cₚ = 2 + 4 = 6 μF,　C = \\frac{6 × 6}{6 + 6} = 3 μF",
        "answer": "3 μF"
      },
      {
        "label": "(4)",
        "title": "直列部分の電荷から端子電圧を求める",
        "explanation": "まず回路全体の合成静電容量と電源電圧から電荷を求める。直列の各まとまりが蓄える電荷の大きさは同じなので、その電荷を目的のコンデンサの静電容量で割る。",
        "formula": "Q = CV,　V₁ = \\frac{Q}{C₁}",
        "calculation": "Q = 3 μF × 60 V = 180 μC,　V₁ = \\frac{180 μC}{6 μF} = 30 V",
        "answer": "30 V"
      }
    ]
  },
  {
    "title": "静電エネルギー・電荷の再分配",
    "lead": "エネルギーを求めるときは与えられた量と単位を、つなぎ替えるときは電荷の行き先を確かめよう。",
    "items": [
      {
        "label": "(1)",
        "title": "静電容量と電圧からエネルギーを求める",
        "explanation": "ジュールで求めるため、静電容量をマイクロファラドからファラドへ換算する。電圧を二乗し、容量を掛けて半分にする。二乗するのは電圧だけ。",
        "formula": "W = \\frac{1}{2}CV²",
        "calculation": "C = 20 × 10⁻⁶ F,　W = \\frac{1}{2} × 20 × 10⁻⁶ × 100² = 0.1 J",
        "answer": "0.1 J"
      },
      {
        "label": "(2)",
        "title": "電荷と端子電圧からエネルギーを求める",
        "explanation": "充電する間、端子電圧はゼロから最終値まで徐々に上がる。電荷と電圧のグラフで見ると、蓄えたエネルギーは三角形の面積。電荷と最終電圧を掛けた半分になる。",
        "formula": "W = \\frac{1}{2}VQ",
        "calculation": "W = \\frac{1}{2} × 20 × 0.4 = 4 J",
        "answer": "4 J"
      },
      {
        "label": "(3)",
        "title": "つなぎ替えた後の共通の電圧",
        "explanation": "電源から切り離して並列につなぐと、充電してあった側の電荷が、最初は未充電だった側にも移る。つなぎ替える前の電荷を求め、その値を並列の合成静電容量で割ると、落ち着いた後の共通の端子電圧になる。",
        "formula": "Q = C₁V₀,　V = \\frac{Q}{C₁ + C₂}",
        "calculation": "Q = 30 μF × 100 V = 3,000 μC,　V = \\frac{3,000 μC}{(30 + 20) μF} = 60 V",
        "answer": "60 V"
      }
    ]
  },
  {
    "title": "図から磁界の向きを読む",
    "lead": "⊙ は矢の先を正面から見た形で、紙面の手前向きです。⊗ は矢の羽を後ろから見た形で、紙面の奥向きです。図の記号が電流を示すのか、答えとして磁界の向きを示すのかを区別しましょう。",
    "items": [
      {
        "label": "(1)",
        "title": "直線導体の横にある点",
        "explanation": "右手の親指を導体に沿って電流の向きに合わせます。残りの指で導体を握り、導体の右側にある点Pで、指先が紙面に入るか、紙面から出るかを確かめましょう。",
        "answer": "カ　紙面の奥向き（⊗）"
      },
      {
        "label": "(2)",
        "title": "導体の断面の真上にある点",
        "explanation": "断面の ⊗ に合わせて右手の親指を奥に向けると、磁界は時計回りになります。時計の文字盤で点Pは12時の位置です。針先が次へ進む向きが、そこでの磁界の向きです。",
        "answer": "ア　右向き（→）"
      },
      {
        "label": "(3)",
        "title": "導体の断面の右にある点",
        "explanation": "断面の ⊙ に合わせて右手の親指を手前に向けると、磁界は反時計回りになります。点Pは時計の3時の位置です。そこから円周を反時計回りにたどったときの接線の向きを読み取ります。",
        "answer": "ウ　上向き（↑）"
      },
      {
        "label": "(4)",
        "title": "円形コイルの中心",
        "explanation": "右手の4本の指をコイルの電流に沿って反時計回りに曲げます。立てた親指が、中心Pでコイルの面を貫く磁界の向きを示します。",
        "answer": "オ　紙面の手前向き（⊙）"
      },
      {
        "label": "(5)",
        "title": "ソレノイドの内部",
        "explanation": "点Pの真上の導線は ⊗ なので、そのまわりの磁界は時計回りです。真下の導線は ⊙ なので反時計回りです。上の円の下端と、下の円の上端に接線の矢印を描くと、点Pでは二つの矢印が同じ向きに重なります。",
        "answer": "イ　左向き（←）"
      }
    ]
  },
  {
    "title": "磁極に働く力と磁界の強さ",
    "lead": "力 F の単位は N、磁界の強さ H の単位は A/m、磁極の強さ m の単位は Wb です。求めたい量の記号と単位を先に書くと、使う式を選びやすくなります。",
    "items": [
      {
        "label": "(1)",
        "title": "二つの磁極の間に働く力",
        "explanation": "磁極の強さを二つとも掛けます。距離 r は m にそろえ、距離だけを2乗して分母に置きます。10の累乗を含む数どうしの掛け算では指数を足します。",
        "formula": "F = k × \\frac{m₁m₂}{r²}　（空気中では k ≈ 6.33 × 10⁴）",
        "calculation": "F = 6.33 × 10⁴ × \\frac{(2 × 10⁻⁴) × (5 × 10⁻⁴)}{(0.1)²} = 0.633 N",
        "answer": "0.633 N"
      },
      {
        "label": "(2)",
        "title": "一つの磁極がつくる磁界",
        "explanation": "磁界をつくる磁極は一つなので、分子にはその強さ m が一つだけ入ります。磁極から測定点までの距離を m で表し、その2乗で割ります。",
        "formula": "H = k × \\frac{m}{r²}　（空気中では k ≈ 6.33 × 10⁴）",
        "calculation": "H = 6.33 × 10⁴ × \\frac{1 × 10⁻⁴}{(0.1)²} = \\frac{6.33}{0.01} = 633 A/m",
        "answer": "633 A/m"
      },
      {
        "label": "(3)",
        "title": "力から磁極の強さを逆算する",
        "explanation": "磁界の強さ H と力 F が分かっているので、F = mH の両辺を H で割ります。得られた小数を指定された10の累乗で表し、空欄に入る係数を読み取ります。",
        "formula": "m = \\frac{F}{H}",
        "calculation": "m = \\frac{0.2}{400} = 0.0005 Wb = 5 × 10⁻⁴ Wb",
        "answer": "5 × 10⁻⁴ Wb（空欄は 5）"
      }
    ]
  },
  {
    "title": "電流がつくる磁界を計算する",
    "lead": "導体の形と、磁界を調べる場所をセットで見ます。特に r が「導体から点までの距離」「円形コイルの半径」「環状コイルの平均半径」のどれを表すかに注意しましょう。",
    "items": [
      {
        "label": "(1)",
        "title": "長い直線導体から離れた点",
        "explanation": "磁界は導体を中心とする同心円に沿います。導体から測定点までの距離を r とすると、その円周は 2πr です。電流 I をこの円周で割ります。",
        "formula": "H = \\frac{I}{2πr}",
        "calculation": "H = \\frac{6.28}{2 × 3.14 × 0.5} = \\frac{6.28}{3.14} = 2 A/m",
        "answer": "2 A/m"
      },
      {
        "label": "(2)",
        "title": "円形コイルの中心",
        "explanation": "中心では各巻線のつくる磁界が同じ向きに重なるため、電流に巻数 N を掛けます。中心の磁界の式の分母は、半径 r の2倍です。",
        "formula": "H = \\frac{NI}{2r}",
        "calculation": "H = \\frac{10 × 2}{2 × 0.1} = \\frac{20}{0.2} = 100 A/m",
        "answer": "100 A/m"
      },
      {
        "label": "(3)",
        "title": "長いソレノイドの内部",
        "explanation": "この式で使う巻数は、コイル全体の巻数でなく、長さ1 mあたりの巻数です。ここではそれを小文字の n と書きます。1 mあたりの値が与えられたら、そのまま電流に掛けます。",
        "formula": "H = nI",
        "calculation": "H = 500 × 4 = 2000 A/m",
        "answer": "2000 A/m"
      },
      {
        "label": "(4)",
        "title": "環状コイルに必要な電流",
        "explanation": "コイルの平均半径を r、全体の巻数を N とします。内部の磁界の式の両辺に平均円周 2πr を掛け、さらに N で割ると、求めたい電流 I が残ります。",
        "formula": "H = \\frac{NI}{2πr}　→　I = \\frac{2πrH}{N}",
        "calculation": "I = \\frac{2 × 3.14 × 0.05 × 1000}{100} = \\frac{314}{100} = 3.14 A",
        "answer": "3.14 A"
      }
    ]
  }
];
  const topics = [
    { name: '基礎知識', lesson: 'poles', diagram: 'magnet-field', caption: '磁石の外側では、磁力線の矢印はN極からS極へ向かいます。' },
    { name: 'コンデンサの接続', lesson: 'series', diagram: 'capacitor-parallel', caption: '同じ2点につながっている部分をたどると、並列接続が見つかります。' },
    { name: 'エネルギーと電荷', lesson: 'energy', diagram: 'capacitor-energy', caption: '電源から切り離したコンデンサには、電荷とエネルギーが蓄えられています。' },
    { name: '磁界の向き', lesson: 'direction', diagram: 'wire-field', caption: '電流が手前を向く例です。磁界は導線を中心とする円の接線方向を向きます。' },
    { name: '磁極に働く力', lesson: 'point-field', diagram: 'pole-field', caption: '磁界をつくる磁極と、その磁界の中で力を受ける磁極を区別します。' },
    { name: '電流と磁界の強さ', lesson: 'current-field', diagram: 'toroid-field', caption: '環状コイルでは、輪の中心から巻線の中央までの平均半径を使います。' }
  ];
  const math = value => window.StudyMath.text(value);

  function sectionLink(number, label, attributes = '') {
    return '<a href="#exam-review/' + number + '" ' + attributes + '>' + label + '</a>';
  }

  function question(item) {
    const formula = item.formula ? '<p class="review-formula">' + math(item.formula) + '</p>' : '';
    const calculation = item.calculation ? '<p class="review-formula">' + math(item.calculation) + '</p>' : '';
    const answer = item.answer
      ? '<details class="review-answer"><summary>答えを確かめる</summary>' + calculation + '<p><strong>' + math(item.answer) + '</strong></p></details>'
      : '';
    return '<li class="review-question"><h3><span>' + math(item.label) + '</span>' + math(item.title) + '</h3><p>'
      + math(item.explanation) + '</p>' + formula + answer + '</li>';
  }

  window.renderExamReview = function renderExamReview(id) {
    const number = /^[1-6]$/.test(id) ? Number(id) : 1;
    const section = sections[number - 1];
    const topic = topics[number - 1];
    const menu = topics.map((entry, index) => {
      const linkLabel = '<span>大問' + (index + 1) + '</span><strong>' + math(entry.name) + '</strong>';
      return sectionLink(index + 1, linkLabel, index + 1 === number ? 'aria-current="page"' : '');
    }).join('');
    const previous = number > 1 ? sectionLink(number - 1, '前の大問へ') : '';
    const next = number < sections.length ? sectionLink(number + 1, '次の大問へ') : '';
    const example = section.example ? '<aside class="review-example"><h3>解き直しの例題</h3><p>' + math(section.example[0])
      + '</p><details class="review-answer"><summary>考え方と答えを見る</summary><p>' + math(section.example[1]) + '</p></details></aside>' : '';
    return '<div class="exam-review"><header class="review-heading"><h1>テストの解説</h1>'
      + '<p>2学期期末テストの答案を手元に置いて、見直したい大問を選んでください。各小問の「答えを確かめる」で正答を確認できます。</p>'
      + '<div class="review-originals"><a href="exam-paper.pdf" target="_blank" rel="noopener">問題用紙を開く（PDF）</a>'
      + '<a href="exam-model-answers.pdf" target="_blank" rel="noopener">模範解答を開く（PDF）</a></div></header>'
      + '<nav class="review-menu" aria-label="解説する大問">' + menu + '</nav>'
      + '<section aria-labelledby="review-topic"><header class="review-topic-head"><div><p class="review-number">大問' + number + '</p>'
      + '<h2 id="review-topic" tabindex="-1">' + math(section.title) + '</h2><p>' + math(section.lead) + '</p></div>'
      + '<figure><img src="assets/diagrams/' + topic.diagram + '.svg" alt="' + math(topic.caption) + '" width="480" height="280"></figure></header>'
      + '<ol class="review-questions">' + section.items.map(question).join('') + '</ol>' + example + '</section>'
      + '<nav class="review-footer" aria-label="復習の移動先"><a href="#lesson/' + topic.lesson + '">関連する単元を復習</a>'
      + '<div>' + previous + next + '</div></nav></div>';
  };
})();

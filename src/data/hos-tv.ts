export interface HosTvVideo {
  id: string;
  title_ja: string;
  title_en: string | null;
}

export interface HosTvChannel {
  id: string;
  name_ja: string;
  name_en: string;
  handle: string;
  description_ja: string;
  description_en: string;
  subscriberCount: string;
  channelUrl: string;
  channelId: string;
  videos: HosTvVideo[];
}

export const channels: HosTvChannel[] = [
  {
    id: 'mioyashiro',
    name_ja: 'Mio Yashiro TV',
    name_en: 'Mio Yashiro TV',
    handle: '@mioyashirotv5415',
    description_ja: 'Group YGD会長 社美緒の公式チャンネル。ホスト業界の最前線を発信。',
    description_en: 'Official channel of Mio Yashiro, president of Group YGD.',
    subscriberCount: '—',
    channelUrl: 'https://www.youtube.com/@mioyashirotv5415',
    channelId: 'UCH6wqY1Ve2N47oKZ4tgirqA',
    videos: [
      { id: 'MwekzNHS14I', title_ja: '「お客様を舐めてるよ」大型イベントのパフォーマーとして出演した社美緒とユグドラシルのホスト達だったが舞台裏で揉め事が���生', title_en: null },
      { id: '9pdZAAF5Hvw', title_ja: '「君たちとリーヴを作るつもりはない」社美緒の意志を継ぎ苺愛ロマがリーヴに移籍！しかし彼が見た景色とは… #リーヴスラシル', title_en: null },
      { id: 'VOWR4VdmM4w', title_ja: '【ヴァルハラからロマが消えた】突如お店から姿を消した苺愛ロマの行方は…その裏に秘めた社美緒との葛藤 #ヴァルハラ', title_en: null },
      { id: 'Gnqe63wOVFY', title_ja: '「話す価値がねぇ」苺愛ロマが札幌を離れ、大きな穴が空いてしまったユグド札幌でキャストと運営が激突する #ユグドラシル札幌', title_en: null },
      { id: 'CgF9xbH7wtc', title_ja: '「今までサボってただけ」ユグホンと比べて大阪のレベルが低いと社美緒が直球でミナミのホスト達に現実を叩きつける！#ユグドラシル大阪', title_en: null },
      { id: 'rOJbYb2n8Ic', title_ja: '「そのままだとお前らは炎上する」櫻井瑛紫と衝突した動城ハウルとその後のユグ本は… #ユグドラシル本店', title_en: null },
      { id: 'qVIN1REVsUw', title_ja: '「結局お前らが独占してる」トップを走る者達が背負うモノは売上だけでは足らない…社美緒が課した重い言葉 #ユグドラシル本店', title_en: null },
      { id: '9HYkljACF3Q', title_ja: '「自分たちが正しいと思って仕事してる」天下のユグホンに社美緒が投げかけた言葉は厳しいものだった…迫るヴァルハラに対し8月の結果は… #ユグドラシル本店 #ヴァルハラ', title_en: null },
      { id: '06H4dXmBU-o', title_ja: '【方向性の違い】大きなイベント出演の裏側で揉める男たち', title_en: null },
      { id: '5_bBgP94pD8', title_ja: 'ロマ移籍「君たちとリーヴスラシルを作るつもりはない」', title_en: null },
    ],
  },
  {
    id: 'sukima',
    name_ja: 'りっくんのすきま',
    name_en: 'Rikkun\'s Sukima',
    handle: '@sukima_watabokori',
    description_ja: '陸斗さんのチャンネル。ほすちるメンバーがお届けする歌舞伎町の日常。',
    description_en: 'Rikkun\'s personal channel. Daily life in Kabukicho.',
    subscriberCount: '—',
    channelUrl: 'https://www.youtube.com/@sukima_watabokori',
    channelId: 'UCXTd3T-pvVD0TgjT9smn7HQ',
    videos: [
      { id: '6IOeB-8eQCw', title_ja: '撮影場所で摘発！深夜の歌舞伎町事件／いいねをして有罪判決のストーカー', title_en: null },
      { id: 'xXp9F0NLZE8', title_ja: '【噂のりっくん誕生日バトル】vs鳳帝/鳳条歩・詩音・れいや/きゃべつ', title_en: null },
      { id: 'oX1V2nJzJzM', title_ja: '銀座クラブのクラウドファンディングに新たなタレコミが！', title_en: null },
      { id: 'GWWbc5EMFG8', title_ja: '銀座の闇の話からTOPDANDY鳳条 歩コラボで緩急えぐすぎｗｗｗ', title_en: null },
      { id: 'C_CpY3utENc', title_ja: '【衝撃】日本人キャバ嬢がハワイで入国拒否に遭う映像がアメリカのドキュメンタリーで放映中！', title_en: null },
      { id: 'hudx9buS8vE', title_ja: '【2019-2025】6年間の誕生日の軌跡', title_en: null },
      { id: '-H9DgjW9oFA', title_ja: '元セレステ帝蓮管轄のホストの凶悪な実態が露わに！', title_en: null },
      { id: 'OcyJoPJLk7Y', title_ja: 'クラブNanae営業停止！まさかのクラファン内容に驚きすぎて笑いが止まらないｗｗｗ', title_en: null },
      { id: 'OuSnxUW3Ojw', title_ja: 'ホスト論のはずがフレネミー発覚？！', title_en: null },
    ],
  },
  {
    id: 'hostchildren',
    name_ja: 'ほすちる「Host children」',
    name_en: 'Host children',
    handle: '@-Hostchildren',
    description_ja: '歌舞伎町現役ホスト210K登録者チャンネル。話題のりっくんを中心にホスト業界のリアルを配信。',
    description_en: '210K+ subscriber channel run by active Kabukicho hosts.',
    subscriberCount: '210K+',
    channelUrl: 'https://www.youtube.com/@-Hostchildren',
    channelId: 'UCth8GGZ6EjARHI1Hhx-cgjg',
    videos: [
      { id: '4ig1AskG0ys', title_ja: '【卒業】優士くんがローランドグループを電撃卒業！？ 11年間ローランドの右腕だった本人に直接電話してみた結果…。', title_en: null },
      { id: 'yf7dWh7wWK4', title_ja: '【はぁ？】「金使ったから全部OKじゃねえ！」姫の”ある発言��に現役ホストがブチギレ💢【フリートーク】', title_en: null },
      { id: 'UQQR4_k8UKk', title_ja: '【炎上】ホスト業界で引き抜き騒動！？大手ホストグループの会長がやり口を暴露＆ブチギレ💢DM内容はホント？ヤラセ？【ホストコール】', title_en: null },
      { id: 'NUuR9XQAgx0', title_ja: '【大激怒💢】ホストクラブ6店舗を辛口レビューした女性に現役ホストがブチギレ💢💢', title_en: null },
      { id: 'fmOoDsmdeA0', title_ja: '【激写】某ホスト掲示板に晒された写真の真相…所��ホストが女性と歩く姿を撮られた件について。', title_en: null },
      { id: 'DJGd46Yo8ZE', title_ja: '【推定2億！？】令和の虎・林社長があっすんの誕生日にアルマンド50本のシャンパンタワーが規格外すぎる件...。', title_en: null },
      { id: 'EyAIwjf1gQs', title_ja: '入店すぐにローランドグループで売上No 1獲得！？HOST CALL不合格から這い上がったハゲホスト「黒執事 銃兎」の現在に迫る！【THE MIYABI -OSAKA-】', title_en: null },
      { id: '6_UXwCVOjFg', title_ja: '【賛否両論】ネットで酷評されたコンビニ飯を食べてみた結果…まさかの展開に。', title_en: null },
      { id: 'd5eTyWZCxvA', title_ja: '【速報】10月度ランウェイ【2026】', title_en: null },
      { id: '1_M6LugCVd4', title_ja: '【速報】ハロウィン限定ランウェイ【2026】', title_en: null },
    ],
  },
  {
    id: 'jituroku',
    name_ja: '実録ホスメンタリー',
    name_en: 'Jitsuroku Hosumentary',
    handle: '@jiturokuhosumentari',
    description_ja: 'エルコレ「club Leo」を中心に、キャストたちのリアルな日常と葛藤を追う密着ドキュメンタリー。15言語字幕対応。',
    description_en: 'Documentary series following host club "Leo" cast members.',
    subscriberCount: '—',
    channelUrl: 'https://www.youtube.com/@jiturokuhosumentari',
    channelId: 'UCxERO5haw0vzwIY1_xqdAdg',
    videos: [
      { id: 'vjHAO_GxRWM', title_ja: '【抗争激化】「金夜叉は墓場だと舐めてた」因縁の両者は和解できるのか', title_en: null },
      { id: 'OcJdpK5VyLc', title_ja: '【全面抗争】「クソガキが！地獄見せてやる」SNSの喧嘩が店舗同士の争いに発展', title_en: null },
      { id: 'qIphPR37Z6k', title_ja: '【決裂】「仲間に掛ける言葉じゃねぇ」両者の対立がついに敵対関係へ', title_en: null },
      { id: 'I8ol4hMMLrE', title_ja: '【泥沼】「お前らやってみろよ」キャストと運営・内勤が真っ向から対立', title_en: null },
      { id: '4XXG72ksxzM', title_ja: '【落胆】「犬になりたくねぇ」あまりに幼稚な言い分に言葉を失う', title_en: null },
      { id: 'yH2GU-gBoBA', title_ja: '【対立】「ホストなんて頭おかしくてなんぼ」正反対の価値観が真っ向から衝突', title_en: null },
      { id: 'WUDHeO2oU5M', title_ja: '【異常事態】「お前の覚悟見せろよ」責任者不在で現場から不満が爆発', title_en: null },
      { id: 'eSp1zrbN_ik', title_ja: '【限界】「辞めた方がいいのかな…」30歳ホストが迎えた人生の岐路', title_en: null },
    ],
  },
  {
    id: 'kabukicholcolle',
    name_ja: 'エルコレ〜歌舞伎超TV〜',
    name_en: 'ERCOLLE Kabukicho TV',
    handle: '@kabukicholcolle',
    description_ja: '歌舞伎町を中心に全国展開する「エルコレ」の一推しチャンネル。軍神「心湊 一希」が魅せるホストクラブのリアルな裏側。',
    description_en: 'Official ERCOLLE channel featuring nationwide host clubs.',
    subscriberCount: '—',
    channelUrl: 'https://www.youtube.com/@kabukicholcolle',
    channelId: 'UCXE7B45KTRYX-I3XPFDnE4g',
    videos: [
      { id: '1G7lwGGGvkE', title_ja: '【最凶事件】「助けてください…」本気湊が拉致！？拳銃、強盗、襲撃被害に', title_en: null },
      { id: 'GtVW9SPliE0', title_ja: '【一触即発】「ノアの本性が嫌いだわ」孔明とノアが本心をぶつけ合う', title_en: null },
      { id: 'au-Epce4w8w', title_ja: '【決着】「絶対に許さねぇ」LiTA乱闘問題で譲れない本音が炸裂', title_en: null },
      { id: 'xn2q7T3QXWI', title_ja: '【激昂】「もう我慢できねぇ」ついにJINがブチギレ、現場は大荒れへ', title_en: null },
      { id: 'lbkdRJpvUpM', title_ja: '【初舞台】「ヤベェ、興奮が収まらねぇ」本気湊が1700人の前で魂のスピーチ', title_en: null },
      { id: 'nfPVM2NfnL4', title_ja: '【断絶】「お前ら卑怯なんだよ！」ノアを巡り本人不在で対立激化', title_en: null },
      { id: 'qTaBdt9cy4E', title_ja: '【完全決裂】「お前に負けてるところ1つもねぇ」互いに一歩も譲らず関係は最悪に', title_en: null },
      { id: 'Q5WVYIiKbVw', title_ja: '【激突】「お前らは逃げてるだけ！向き合え！」まとまりのないLiTAにノアが乗り込む', title_en: null },
    ],
  },
];

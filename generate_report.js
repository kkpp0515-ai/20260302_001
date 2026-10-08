const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  AlignmentType, HeadingLevel, WidthType, BorderStyle, ShadingType,
  VerticalAlign, TableLayoutType,
} = require('docx');
const fs = require('fs');

const COLOR = {
  blue:    '1F3864',
  lightBlue: 'D6E4F0',
  midBlue: '2E75B6',
  green:   '375623',
  lightGreen: 'E2EFDA',
  orange:  'C55A11',
  lightOrange: 'FCE4D6',
  yellow:  'FFFF00',
  gray:    'F2F2F2',
  darkGray:'595959',
  white:   'FFFFFF',
  red:     'C00000',
};

function heading1(text) {
  return new Paragraph({
    text,
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 360, after: 120 },
    run: { color: COLOR.blue, bold: true, size: 28 },
  });
}

function heading2(text) {
  return new Paragraph({
    children: [new TextRun({ text, bold: true, size: 24, color: COLOR.midBlue })],
    spacing: { before: 280, after: 80 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: COLOR.midBlue } },
  });
}

function heading3(text) {
  return new Paragraph({
    children: [new TextRun({ text, bold: true, size: 22, color: COLOR.blue })],
    spacing: { before: 200, after: 60 },
  });
}

function body(text, options = {}) {
  return new Paragraph({
    children: [new TextRun({ text, size: 20, ...options })],
    spacing: { before: 60, after: 60 },
  });
}

function bullet(text, bold_part = null) {
  const children = [];
  if (bold_part) {
    const idx = text.indexOf(bold_part);
    if (idx > -1) {
      children.push(new TextRun({ text: text.slice(0, idx), size: 20 }));
      children.push(new TextRun({ text: bold_part, size: 20, bold: true }));
      children.push(new TextRun({ text: text.slice(idx + bold_part.length), size: 20 }));
    } else {
      children.push(new TextRun({ text, size: 20 }));
    }
  } else {
    children.push(new TextRun({ text, size: 20 }));
  }
  return new Paragraph({
    children,
    bullet: { level: 0 },
    spacing: { before: 40, after: 40 },
  });
}

function spacer() {
  return new Paragraph({ text: '', spacing: { before: 80, after: 80 } });
}

function noteBox(text) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            shading: { type: ShadingType.CLEAR, fill: COLOR.lightBlue },
            borders: {
              top: { style: BorderStyle.SINGLE, size: 4, color: COLOR.midBlue },
              bottom: { style: BorderStyle.SINGLE, size: 4, color: COLOR.midBlue },
              left: { style: BorderStyle.THICK, size: 12, color: COLOR.midBlue },
              right: { style: BorderStyle.NONE, size: 0, color: COLOR.white },
            },
            children: [new Paragraph({
              children: [new TextRun({ text, size: 20, color: COLOR.blue })],
              spacing: { before: 80, after: 80 },
            })],
          }),
        ],
      }),
    ],
  });
}

// --- テーブル作成ユーティリティ ---
function cell(text, opts = {}) {
  const { fill = COLOR.white, bold = false, color = '000000', align = AlignmentType.LEFT } = opts;
  return new TableCell({
    shading: { type: ShadingType.CLEAR, fill },
    verticalAlign: VerticalAlign.CENTER,
    children: [new Paragraph({
      alignment: align,
      children: [new TextRun({ text: String(text), bold, size: 18, color })],
      spacing: { before: 60, after: 60 },
    })],
  });
}

function headerCell(text) {
  return cell(text, { fill: COLOR.blue, bold: true, color: COLOR.white, align: AlignmentType.CENTER });
}

// ============================
// ドキュメント生成
// ============================
const doc = new Document({
  styles: {
    default: {
      document: {
        run: { font: 'Meiryo', size: 20 },
      },
    },
  },
  sections: [{
    properties: {
      page: {
        margin: { top: 1080, bottom: 1080, left: 1080, right: 1080 },
      },
    },
    children: [

      // ===== タイトル =====
      new Paragraph({
        children: [new TextRun({ text: 'EB / IB キャンペーン 効果分析レポート', bold: true, size: 36, color: COLOR.blue })],
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 80 },
      }),
      new Paragraph({
        children: [new TextRun({ text: 'しんちゃん  |  YouTube New Discovery  |  2026年4月（暫定版）', size: 20, color: COLOR.darkGray })],
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 40 },
      }),
      new Paragraph({
        children: [new TextRun({ text: '作成日：2026年4月28日', size: 18, color: COLOR.darkGray })],
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 200 },
      }),

      // ===== 1. 概要 =====
      heading1('1. 分析概要'),
      body('本レポートは、YouTube New Discoveryにおける外部ブラウザ（EB：External Browser）と\nアプリ内ブラウザ（IB：In-App Browser）の2キャンペーンの効果を比較・分析したものです。'),
      spacer(),

      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({ children: [
            headerCell('項目'),
            headerCell('内容'),
          ]}),
          new TableRow({ children: [
            cell('分析期間', { fill: COLOR.gray, bold: true }),
            cell('2026年4月1日〜4月28日'),
          ]}),
          new TableRow({ children: [
            cell('比較対象', { fill: COLOR.gray, bold: true }),
            cell('ja_NewDiscoveryEBand（EB）vs ja_NewDiscoveryIBand（IB）'),
          ]}),
          new TableRow({ children: [
            cell('配信面', { fill: COLOR.gray, bold: true }),
            cell('YouTube New Discovery'),
          ]}),
          new TableRow({ children: [
            cell('比較指標', { fill: COLOR.gray, bold: true }),
            cell('d1/d3/d7リテンションレート、CPA、CreateroleCV'),
          ]}),
          new TableRow({ children: [
            cell('EB・IBの違い', { fill: COLOR.gray, bold: true }),
            cell('EB：外部ブラウザへ遷移　IB：アプリ内ブラウザで遷移（その他条件は統一）'),
          ]}),
        ],
      }),

      spacer(),

      // ===== 2. キャンペーン基本パフォーマンス =====
      heading1('2. キャンペーン基本パフォーマンス（4月合計）'),

      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({ children: [
            headerCell('指標'),
            headerCell('EBand（外部ブラウザ）'),
            headerCell('IBand（アプリ内ブラウザ）'),
            headerCell('差異'),
          ]}),
          new TableRow({ children: [
            cell('消費予算', { fill: COLOR.gray, bold: true }),
            cell('6,646', { align: AlignmentType.CENTER }),
            cell('8,892', { align: AlignmentType.CENTER }),
            cell('EB △2,246', { align: AlignmentType.CENTER }),
          ]}),
          new TableRow({ children: [
            cell('FirstpayCV', { fill: COLOR.gray, bold: true }),
            cell('14件', { align: AlignmentType.CENTER }),
            cell('31件', { align: AlignmentType.CENTER }),
            cell('EB △17件', { align: AlignmentType.CENTER, color: COLOR.red }),
          ]}),
          new TableRow({ children: [
            cell('FirstpayCPA', { fill: COLOR.gray, bold: true }),
            cell('475', { align: AlignmentType.CENTER, color: COLOR.red }),
            cell('287', { align: AlignmentType.CENTER }),
            cell('EB +188（高コスト）', { align: AlignmentType.CENTER, color: COLOR.red }),
          ]}),
          new TableRow({ children: [
            cell('CreateroleCV', { fill: COLOR.gray, bold: true }),
            cell('3,751件', { align: AlignmentType.CENTER }),
            cell('3,770件', { align: AlignmentType.CENTER }),
            cell('ほぼ同数', { align: AlignmentType.CENTER }),
          ]}),
          new TableRow({ children: [
            cell('CreateroleCPA', { fill: COLOR.gray, bold: true }),
            cell('1.77', { align: AlignmentType.CENTER, bold: true, color: COLOR.green }),
            cell('2.36', { align: AlignmentType.CENTER }),
            cell('EB △0.59（低コスト）✅', { align: AlignmentType.CENTER, color: COLOR.green }),
          ]}),
        ],
      }),

      spacer(),
      noteBox('⚠️  表面上はIBがFirstpayCPAで優位に見えるが、後述のクリエイティブ配信偏差が主因であり、正確な比較にはなっていない。'),

      // ===== 3. 発見：クリエイティブ配信偏差 =====
      heading1('3. 重要発見：クリエイティブ配信偏差が比較を歪めていた'),

      heading2('3-1. 何が起きていたか'),
      body('EBとIBは動画・静止画クリエイティブをともに同条件で入稿したが、YouTubeのアルゴリズムが各キャンペーンに対して異なるクリエイティブを優先配信した。'),
      spacer(),

      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({ children: [
            headerCell('キャンペーン'),
            headerCell('優先配信されたクリエイティブ'),
            headerCell('CV数への影響'),
          ]}),
          new TableRow({ children: [
            cell('IBand', { fill: COLOR.lightBlue, bold: true }),
            cell('動画クリエイティブ中心', { fill: COLOR.lightBlue }),
            cell('CV量多（102〜368件/日）', { fill: COLOR.lightBlue }),
          ]}),
          new TableRow({ children: [
            cell('EBand', { fill: COLOR.lightOrange, bold: true }),
            cell('静止画クリエイティブ中心', { fill: COLOR.lightOrange }),
            cell('CV量少（45〜219件/日）', { fill: COLOR.lightOrange }),
          ]}),
        ],
      }),

      spacer(),
      body('この偏差は4/8〜4/13に最も顕著となり、IBが圧倒的なCV量を獲得した一方で、EBは静止画中心の少量配信に留まった。'),

      heading2('3-2. 4/20：クリエイティブ追加有効化による転換点'),
      body('4/20に新たなクリエイティブを有効化したことで、YouTubeアルゴリズムが徐々に両者へバランスよく配信し始め、4/22頃から条件が近似。'),

      spacer(),

      // フェーズタイムライン
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({ children: [
            headerCell('期間'),
            headerCell('状況'),
            headerCell('EB CV/日'),
            headerCell('IB CV/日'),
          ]}),
          new TableRow({ children: [
            cell('4/3〜4/14', { fill: COLOR.lightOrange, bold: true }),
            cell('配信偏差フェーズ\n（IB→動画、EB→静止画）', { fill: COLOR.lightOrange }),
            cell('45〜219', { fill: COLOR.lightOrange, align: AlignmentType.CENTER }),
            cell('102〜368', { fill: COLOR.lightOrange, align: AlignmentType.CENTER }),
          ]}),
          new TableRow({ children: [
            cell('4/15〜4/18', { fill: COLOR.gray }),
            cell('EB一時爆増（静止画大量配信）'),
            cell('147〜669', { align: AlignmentType.CENTER }),
            cell('8〜139', { align: AlignmentType.CENTER }),
          ]}),
          new TableRow({ children: [
            cell('4/19〜4/21', { fill: COLOR.gray }),
            cell('IB再拡大'),
            cell('24〜37', { align: AlignmentType.CENTER }),
            cell('55〜280', { align: AlignmentType.CENTER }),
          ]}),
          new TableRow({ children: [
            cell('4/22〜現在', { fill: COLOR.lightGreen, bold: true }),
            cell('新クリエイティブ配信安定化\n→ 条件が近似', { fill: COLOR.lightGreen }),
            cell('30〜145', { fill: COLOR.lightGreen, align: AlignmentType.CENTER }),
            cell('90〜186', { fill: COLOR.lightGreen, align: AlignmentType.CENTER }),
          ]}),
        ],
      }),

      spacer(),

      // ===== 4. 4/20前後のRR比較 =====
      heading1('4. クリエイティブ条件統一 前後のリテンション比較'),

      heading2('4-1. 加重平均リテンションレート（CV数で重み付け）'),
      spacer(),

      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({ children: [
            headerCell('指標'),
            headerCell('EB（Before ～4/19）'),
            headerCell('IB（Before ～4/19）'),
            headerCell('差'),
            headerCell('EB（After 4/22〜）'),
            headerCell('IB（After 4/22〜）'),
            headerCell('差'),
          ]}),
          new TableRow({ children: [
            cell('d1_rr', { fill: COLOR.gray, bold: true }),
            cell('2.02%', { align: AlignmentType.CENTER }),
            cell('3.02%', { align: AlignmentType.CENTER }),
            cell('−1.01%\n(IB優位)', { fill: COLOR.lightOrange, align: AlignmentType.CENTER }),
            cell('10.17%', { align: AlignmentType.CENTER, bold: true }),
            cell('8.18%', { align: AlignmentType.CENTER }),
            cell('+2.00%\n(EB優位)✅', { fill: COLOR.lightGreen, align: AlignmentType.CENTER, bold: true }),
          ]}),
          new TableRow({ children: [
            cell('d3_rr', { fill: COLOR.gray, bold: true }),
            cell('0.77%', { align: AlignmentType.CENTER }),
            cell('1.66%', { align: AlignmentType.CENTER }),
            cell('−0.89%\n(IB優位)', { fill: COLOR.lightOrange, align: AlignmentType.CENTER }),
            cell('5.10%', { align: AlignmentType.CENTER, bold: true }),
            cell('4.32%', { align: AlignmentType.CENTER }),
            cell('+0.78%\n(EB優位)✅', { fill: COLOR.lightGreen, align: AlignmentType.CENTER, bold: true }),
          ]}),
          new TableRow({ children: [
            cell('総CV数', { fill: COLOR.gray, bold: true }),
            cell('3,120', { align: AlignmentType.CENTER }),
            cell('2,646', { align: AlignmentType.CENTER }),
            cell('', { align: AlignmentType.CENTER }),
            cell('570', { align: AlignmentType.CENTER }),
            cell('709', { align: AlignmentType.CENTER }),
            cell('', { align: AlignmentType.CENTER }),
          ]}),
        ],
      }),

      spacer(),

      heading2('4-2. After期間（4/22〜）日別d1_rr詳細'),
      spacer(),

      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({ children: [
            headerCell('日付'),
            headerCell('EB CV'),
            headerCell('EB d1_rr'),
            headerCell('EB d3_rr'),
            headerCell('IB CV'),
            headerCell('IB d1_rr'),
            headerCell('IB d3_rr'),
            headerCell('d1勝者'),
          ]}),
          ...[
            ['4/22', '30', '6.7%', '3.3%', '90', '4.4%', '5.6%', '✅ EB'],
            ['4/23', '74', '9.5%', '5.4%', '138', '10.1%', '5.8%', '❌ IB'],
            ['4/24', '145', '15.2%', '8.3%', '118', '11.9%', '1.7%', '✅ EB'],
            ['4/25', '104', '9.6%', '1.0%', '71', '11.3%', '4.2%', '❌ IB'],
            ['4/26', '139', '7.2%', '−', '186', '6.5%', '−', '✅ EB'],
            ['4/27', '78', '9.0%', '−', '106', '5.7%', '−', '✅ EB'],
          ].map((row, i) => new TableRow({
            children: row.map((v, j) => {
              const isWin = v.startsWith('✅');
              const isLose = v.startsWith('❌');
              return cell(v, {
                fill: j === 7 ? (isWin ? COLOR.lightGreen : COLOR.lightOrange) : (i % 2 === 0 ? COLOR.white : COLOR.gray),
                bold: j === 7,
                align: j === 0 ? AlignmentType.LEFT : AlignmentType.CENTER,
              });
            }),
          })),
          new TableRow({ children: [
            cell('合計', { fill: COLOR.blue, bold: true, color: COLOR.white }),
            cell('570', { fill: COLOR.blue, color: COLOR.white, align: AlignmentType.CENTER }),
            cell('10.17%', { fill: COLOR.blue, color: COLOR.white, bold: true, align: AlignmentType.CENTER }),
            cell('5.10%', { fill: COLOR.blue, color: COLOR.white, align: AlignmentType.CENTER }),
            cell('709', { fill: COLOR.blue, color: COLOR.white, align: AlignmentType.CENTER }),
            cell('8.18%', { fill: COLOR.blue, color: COLOR.white, align: AlignmentType.CENTER }),
            cell('4.32%', { fill: COLOR.blue, color: COLOR.white, align: AlignmentType.CENTER }),
            cell('EB 4勝 / IB 2勝', { fill: COLOR.blue, color: COLOR.white, bold: true, align: AlignmentType.CENTER }),
          ]}),
        ],
      }),

      spacer(),

      // ===== 5. 考察 =====
      heading1('5. 考察'),

      heading2('5-1. なぜアルゴリズムがクリエイティブ配信を偏らせたか'),
      bullet('YouTubeのアルゴリズムは遷移先の「コンバージョン効率」を学習して配信を最適化する'),
      bullet('IB：動画視聴→タップ→アプリ内完結という短い遷移パスを学習し、動画を優遇'),
      bullet('EB：外部ブラウザへの遷移は「直近CV最大化」では不利に見えるため、クリック率の高い静止画を優遇'),
      bullet('結果として、本来比較したいブラウザ種別の効果がクリエイティブ配信比率に隠蔽された'),

      spacer(),

      heading2('5-2. EBがIBを逆転した理由'),
      bullet('ブラウザゲームはアプリ内ブラウザではなく外部ブラウザで動作する設計のため、EBユーザーのほうがゲームを快適にプレイできる'),
      bullet('快適なプレイ環境 → 翌日以降の再訪（リテンション）に直接影響'),
      bullet('この傾向は社内他媒体でもEB > IBとして確認済みであり、YouTube面でも同様のパターンが現れ始めている'),

      spacer(),

      heading2('5-3. Before期のIB優位はノイズだった'),
      noteBox('Before期（〜4/19）でIBがEBを上回っていたd1_rr差（−1.01pt）は、ブラウザ種別の効果差ではなく、クリエイティブ配信偏差（IB→動画集中、EB→静止画集中）によるものと判断される。'),

      spacer(),

      // ===== 6. 現時点の結論 =====
      heading1('6. 現時点の結論（暫定）'),
      spacer(),

      noteBox('YouTube New Discovery面においても、クリエイティブ配信偏差が除去された4/22以降のデータでは、外部ブラウザ（EB）がアプリ内ブラウザ（IB）を d1・d3リテンションレートの両指標で上回っており、社内他媒体の知見「EB > IB」との整合が確認されつつある。\n\n※ サンプル数が少なく（EB 570CV / IB 709CV）、d7・d15は未確定のため、本結論は暫定段階。'),

      spacer(),

      // ===== 7. 今後の確認事項 =====
      heading1('7. 今後の確認事項'),
      spacer(),

      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({ children: [
            headerCell('時期'),
            headerCell('確認内容'),
            headerCell('意義'),
          ]}),
          new TableRow({ children: [
            cell('即時', { fill: COLOR.gray, bold: true }),
            cell('EB/IB各キャンペーンの現在の動画：静止画 配信比率（管理画面）'),
            cell('クリエイティブ偏差が実際に解消されているかを定量確認'),
          ]}),
          new TableRow({ children: [
            cell('5月上旬\n（d7確定）', { fill: COLOR.gray, bold: true }),
            cell('4/22〜4/25のd7_rr'),
            cell('d1の優位がd7まで持続するか。持続すればEB > IB確定に近づく'),
          ]}),
          new TableRow({ children: [
            cell('5月中旬\n（d15確定）', { fill: COLOR.gray, bold: true }),
            cell('4/22〜のd15_rrおよびFirstpayCV推移'),
            cell('課金貢献に直結するかを検証。CPAの逆転が起きれば予算配分変更の根拠に'),
          ]}),
        ],
      }),

      spacer(),
      spacer(),

      new Paragraph({
        children: [new TextRun({ text: '― 以上 ―', size: 18, color: COLOR.darkGray })],
        alignment: AlignmentType.CENTER,
      }),
    ],
  }],
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync('EB_IB_analysis_report.docx', buf);
  console.log('生成完了: EB_IB_analysis_report.docx');
});

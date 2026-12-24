import jobs from './rio-jobs.generated.js?v=20261224-jobs';

const unknown='正確な内容は株式会社 吏央へ直接お問い合わせください。';
const officeJobs=office=>jobs.filter(job=>job.office===office);
const dateLabel=value=>value?value.slice(0,10).replaceAll('-','/'):'';
function paidLabel(job) {
 if (job.status === 'closed') {
  const reference = job.airworkAdId ? `・Airワーク広告番号${job.airworkAdId}・求人番号${job.airworkJobId}` : '';
  const closedDate = job.closedAt ? `・${dateLabel(job.closedAt)}終了` : '';
  return `吏央サイトでの募集終了${reference}${closedDate}`;
 }
 if (!job.airworkAdId) return '募集中';
 const reference = `広告番号${job.airworkAdId}・求人番号${job.airworkJobId}`;
 if (job.airworkAdStartsOn && job.validThrough) {
  return `募集中・Airワーク有料広告・${reference}・配信期間${dateLabel(job.airworkAdStartsOn)}〜${dateLabel(job.validThrough)}`;
 }
 return `Airワーク有料広告配信中・${reference}・${dateLabel(job.validThrough)}まで`;
}
const jobLine=job=>`${job.title}（${job.status==='closed'?'':job.salary+'、'}${paidLabel(job)}）`;
const sapporoJobs=officeJobs('札幌本社');
const yokohamaJobs=officeJobs('横浜支店');
const trialLine=job=>{
 if(job.status==='closed')return `${job.office}の${job.title}は、吏央サイトでは募集終了です。`;
 if(!job.trialConditions?.length)return '';
 return `${job.office}の${job.title}。 ${job.trialConditions.join('')}`;
};
const openJobs=jobs.filter(job=>job.status!=='closed');
const hasOpenSapporo=sapporoJobs.some(job=>job.status!=='closed');
const noOpenJobs='現在、吏央サイトで募集中の求人はありません。今後の募集は求人ページでご確認ください。';
const salary=openJobs.length
 ? `募集中の求人は、${openJobs.map(job=>`${job.office}の${jobLine(job)}`).join('、')}です。経験・資格・能力・勤務内容等で変動します。応募先の最新条件を必ずご確認ください。給与額・採用を確約するものではありません。`
 : noOpenJobs;
const sapporoText=`札幌本社の求人情報です。${sapporoJobs.map(job=>jobLine(job)).join('、')}。${hasOpenSapporo ? '勤務地は札幌市内が中心です。最新の募集状況・勤務開始時期は採用窓口へご確認ください。' : '今後の募集は札幌本社の採用窓口へご確認ください。'}`;
const yokohamaText=`横浜支店の求人情報です。${yokohamaJobs.map(job=>jobLine(job)).join('、')}。最新の募集状況は横浜支店の採用窓口へご確認ください。`;
const links={
 jobs:{label:'求人ページ',href:'/recruit/'},
 apply:{label:'WEB応募・募集要項',href:'/recruit/'},
 phone:{label:'札幌本社に電話',href:'tel:0113748012'},
 yokohamaPhone:{label:'横浜支店に電話',href:'tel:0459303366'},
 contact:{label:'問い合わせ',href:'/#contact-form'},
 sapporo:{label:'札幌の求人',href:'/recruit/sapporo/'},
 company:{label:'会社情報',href:'/#company'},
 works:{label:'施工実績',href:'/sapporo/'}
};
const topics=[
 {label:'仕事内容を知りたい',terms:/仕事内容|解体|土工|現場|常用|請負|工事/,text:'吏央は解体工事・土工工事・とび工事・仮設工事を行っています。札幌は戸建住宅の建物全体の解体から内装解体まで、横浜は新築現場の土工事を中心に取り組んでいます。作業・安全管理・配属の詳細は求人票と採用窓口でご確認ください。',cta:['jobs','works']},
 {label:'給料について',terms:/給与|給料|日給|月給|賃金|職長|手当/,text:salary,cta:['jobs','phone']},
 {label:'寮について',terms:/寮|入居|入寮|住まい/,text:'札幌の解体工の求人には、個室寮20室、寮費月5万円、電気・水道・ガス・Wi-Fi無料の記載があります。各拠点の現在の募集状況は求人ページで、空室や入寮の条件は採用窓口でご確認ください。',cta:['phone','yokohamaPhone','jobs']},
 {label:'未経験でも大丈夫？',terms:/未経験|経験がない|初めて|初心者/,text:hasOpenSapporo
  ? '札幌の解体工の募集では、資材運び・片付け・清掃・作業補助から始め、先輩社員が基本を教えると案内しています。学歴・経験不問の記載があります。採用は面接等で決定します。'
  : openJobs.length ? '未経験の方の応募可否は、求人ページで各職種の募集条件をご確認ください。' : noOpenJobs,
  cta:hasOpenSapporo ? ['sapporo','apply','phone'] : ['jobs','contact']},
 {label:'資格取得について',terms:/資格|免許|取得|会社負担/,text:'札幌の解体工と横浜の土木作業員の求人には、資格取得費用を会社が負担する制度の記載があります。対象資格・申請条件・未経験からの取得手順は採用窓口へご確認ください。',cta:['jobs','phone','yokohamaPhone']},
 {label:'札幌の求人',terms:/札幌|北海道/,text:sapporoText,cta:['sapporo','phone']},
 {label:'横浜の求人',terms:/横浜|神奈川/,text:yokohamaText,cta:['jobs','yokohamaPhone','contact']},
 {label:'応募したい',terms:/応募|面接|勤務開始|採用|働きたい/,text:openJobs.length
  ? '求人ページで募集中の職種を選び、募集要項に記載の方法でご応募ください。採用や開始日の確約はできません。'
  : noOpenJobs,cta:[openJobs.length ? 'apply' : 'jobs','phone','yokohamaPhone','contact']},
 {label:'会社について',terms:/会社|本社|支店|事業|建設業許可/,text:'株式会社 吏央（りお）は札幌本社と横浜支店を拠点に、解体・土工・とび・仮設工事を行っています。建設業許可は北海道知事許可 石第21656号です。詳細は会社情報・許可通知書をご確認ください。',cta:['company','contact']}
];
export default {
 id:'rio',title:'吏央 AI案内',launch:'AIに質問',
 note:'登録情報からご案内します。端末内AIを有効にすると質問の意味から登録情報を探します。質問は外部送信・保存されません。',
 blocked:q=>/個人情報|社員の|従業員の|内部|財務|法律|違法|合法|労災|未公開|保証|確約/.test(q.normalize('NFKC')),
 footer:(openJobs.length ? '応募先の最新条件を必ずご確認ください。' : '最新の募集状況は求人ページでご確認ください。')+'個人情報は入力しないでください。',unknown,topics,links,
 answer(query){
  const q=query.normalize('NFKC').trim();
  if(/個人情報|社員の|従業員の|内部|財務|法律|違法|合法|労災|未公開|保証|確約/.test(q))return {text:unknown,cta:['contact','phone']};
  if(/相談|見積|発注|問い合わせ|問合せ/.test(q))return {text:'工事内容・場所・希望時期をお問い合わせ窓口からお知らせください。金額・工期・対応可否は担当者が確認してご案内します。',cta:['contact','phone','yokohamaPhone']};
  if(/電話|連絡先/.test(q))return {text:'札幌本社：011-374-8012、横浜支店：045-930-3366です。',cta:['phone','yokohamaPhone']};
  if(/試用|研修期間/.test(q)){
   const asksSapporo=/札幌|北海道/.test(q);
   const asksYokohama=/横浜|神奈川/.test(q);
   let candidates=jobs;
   if(asksSapporo&&!asksYokohama)candidates=sapporoJobs;
   if(asksYokohama&&!asksSapporo)candidates=yokohamaJobs;
   const roles=q.match(/一般事務|解体工|土木作業員/g)??[];
   if(roles.length)candidates=candidates.filter(job=>roles.some(role=>job.title.includes(role)));
   const text=candidates.map(trialLine).filter(Boolean).join('\n');
   return {text:text||unknown,cta:['jobs','contact']};
  }
  if(/横浜/.test(q))return topics[6];
  const priority=[topics[1],topics[2],topics[4],topics[3],topics[7],topics[5],topics[8],topics[0]];
  return priority.find(t=>t.terms.test(q))??{text:unknown,cta:['contact','phone']};
 }
};

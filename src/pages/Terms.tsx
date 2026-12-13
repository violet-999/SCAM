import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Globe } from 'lucide-react';

const TERMS_TEXT = {
  en: {
    title: "OAZIS Terms and Conditions",
    text: `
1. INTRODUCTION
Welcome to OAZIS. By registering or logging in, you confirm you have read, understood, and agreed to these Terms.

2. MEMBERSHIP FEE (CRITICAL)
2.1. Membership requires a payment of 4,700 RWF.
2.2. The 4,700 RWF is a strictly NON-REFUNDABLE membership fee.
2.3. It is NOT a deposit, savings, or investment. It cannot be withdrawn, transferred, or refunded under any circumstances.
2.4. Payment grants access to membership services, subject to these terms.

3. DAILY REWARD PROGRAMME
3.1. Eligible members are entitled to a stated daily reward of 300 RWF.
3.2. Rewards are discretionary and subject to the platform's lawful operation and fund availability.
3.3. Rewards are NOT guaranteed investment returns.

4. REFERRAL REWARD PROGRAMME
4.1. OAZIS offers an 850 RWF reward for each qualifying referral.
4.2. Fraud, self-referrals, and duplicate accounts will result in immediate termination without refund.
4.3. Rewards are credited to your earnings balance after verification.

5. EARNINGS AND WITHDRAWALS
5.1. The 4,700 RWF fee is NEVER part of the withdrawable balance.
5.2. Withdrawals are subject to minimum thresholds and verification.
5.3. OAZIS cannot erase legitimate payment obligations by changing internal records.

6. PLATFORM CLOSURE AND TERMINATION (CRITICAL)
6.1. OAZIS reserves the absolute right to suspend, modify, or permanently close the platform at any time, for any reason, as determined by the team in charge.
6.2. In the event of closure, the non-refundable 4,700 RWF membership fee will NOT be returned.
6.3. Members acknowledge that participating in a digital platform involves operational and financial risks.
6.4. Do not participate with money you cannot afford to lose.

7. DATA AND PRIVACY
7.1. OAZIS complies with Rwanda's Law No. 058/2021 on Personal Data Protection.
7.2. Your data is used to operate the platform, verify accounts, and prevent fraud.

8. COMPLIANCE
Nothing in these terms authorizes OAZIS to conduct an activity requiring a financial license without authorization.

9. ACKNOWLEDGEMENT
By using this platform, you voluntarily agree to these terms, acknowledging the non-refundable fee, the daily/referral rewards, and the risk of platform closure.
    `
  },
  rw: {
    title: "Amabwiriza n'Amasezerano ya OAZIS",
    text: `
1. INTANGIRIRO
Murakaza neza kuri OAZIS. Kwiyandikisha cyangwa kwinjira bisobanura ko wemeye amabwiriza ari muri iyi nyandiko.

2. UMUSANZU W'UBUNYAMURYANGO (INGENZI)
2.1. Kuba umunyamuryango bisaba kwishyura 4,700 RWF.
2.2. Aya mafaranga 4,700 RWF NTASUBIZWA (non-refundable).
2.3. Ntabwo ari ingwate, ubwizigame, cyangwa ishoramari. Ntashobora kugarurwa kubera impamvu iyo ari yo yose.
2.4. Kwishyura bituma ubona serivisi z'ubunyamuryango.

3. GAHUNDA Y'IMIHIGO YA BURI MUNSI
3.1. Abanyamuryango bemewe bahabwa 300 RWF ku munsi.
3.2. Iyi mihigo iterwa n'uko platform ikora kandi ikaba ifite amafaranga ahagije.
3.3. Ntabwo ari inyungu z'ishoramari zemejwe.

4. GAHUNDA Y'IMIHIGO Y'ABAGUZWE
4.1. OAZIS itanga 850 RWF kuri buri muntu wazanye.
4.2. Uburiganya, kwiyandikisha inshuro nyinshi, cyangwa kubeshya bizatuma account ifungwa nta gusubizwa.
4.3. Iyi mihigo ihabwa nyuma yo kugenzura.

5. AMAFARANGA YINJIZWE N'UGUSOHOKA
5.1. Amafaranga 4,700 RWF NTIYIGERA aba mu mafaranga ushobora gukura.
5.2. Gusohoka bisaba kugera ku kigero ntarengwa no kugenzurwa.
5.3. OAZIS ntishobora kwirengagiza amafaranga ikwiye abanyamuryango.

6. GUFUNGA PLATFORM (INGENZI)
6.1. OAZIS ifite uburenganzira busesuye bwo guhagarika cyangwa gufunga platform igihe icyo ari cyo cyose, ku mpamvu iyo ari yo yose, nk'uko itsinda rishinzwe ribishaka.
6.2. Iyo platform ifunze, amafaranga 4,700 RWF y'ubunyamuryango NTASUBIZWA.
6.3. Abanyamuryango bemera ko gukoresha platform ikoresheje ikoranabuhanga bifite ingorane.
6.4. Ntukoreshe amafaranga utakwishyura ngo ubure.

7. AMAKURU N'IBANGA
7.1. OAZIS ikurikiza amategeko y'u Rwanda Law No. 058/2021 ku bijyanye n'ibanga ry'amakuru.
7.2. Amakuru yawe akoreshwa mu gukora platform no kurwanya uburiganya.

8. KWEMERA
Uzuza akazu ko wemeye amabwiriza, wemera ko 4,700 RWF itasubizwa, umuhigo wa buri munsi ni 300 RWF, uw'abazanye ni 850 RWF, kandi OAZIS ishobora gufunga igihe icyo ari cyo cyose.
    `
  },
  fr: {
    title: "Termes et Conditions d'OAZIS",
    text: `
1. INTRODUCTION
Bienvenue sur OAZIS. En vous inscrivant ou en vous connectant, vous confirmez avoir lu et accepté ces conditions.

2. FRAIS D'ADHÉSION (CRITIQUE)
2.1. L'adhésion nécessite un paiement de 4 700 RWF.
2.2. Les 4 700 RWF sont des frais d'adhésion STRICTEMENT NON REMBOURSABLES.
2.3. Ce n'est PAS un dépôt, une épargne ou un investissement. Il ne peut pas être retiré ou remboursé.
2.4. Le paiement donne accès aux services d'adhésion.

3. PROGRAMME DE RÉCOMPENSE QUOTIDIENNE
3.1. Les membres éligibles ont droit à une récompense quotidienne de 300 RWF.
3.2. Les récompenses sont discrétionnaires et soumises à la disponibilité des fonds.
3.3. Les récompenses ne sont PAS des retours sur investissement garantis.

4. PROGRAMME DE PARRAINAGE
4.1. OAZIS offre 850 RWF pour chaque parrainage qualifié.
4.2. La fraude et les comptes en double entraîneront une résiliation immédiate sans remboursement.
4.3. Les récompenses sont créditées après vérification.

5. GAINS ET RETRAITS
5.1. Les 4 700 RWF ne font JAMAIS partie du solde retirable.
5.2. Les retraits sont soumis à des seuils minimaux.
5.3. OAZIS ne peut pas effacer ses obligations financières.

6. FERMETURE DE LA PLATEFORME (CRITIQUE)
6.1. OAZIS se réserve le droit absolu de suspendre ou de fermer définitivement la plateforme à tout moment, pour quelque raison que ce soit, selon la décision de l'équipe en charge.
6.2. En cas de fermeture, les frais de 4 700 RWF ne seront PAS remboursés.
6.3. Les membres reconnaissent les risques opérationnels et financiers.
6.4. Ne participez pas avec de l'argent que vous ne pouvez pas vous permettre de perdre.

7. DONNÉES ET CONFIDENTIALITÉ
7.1. OAZIS respecte la loi rwandaise n° 058/2021 sur la protection des données.

8. RECONNAISSANCE
En utilisant cette plateforme, vous acceptez volontairement ces conditions, reconnaissant les frais non remboursables et le risque de fermeture.
    `
  },
  zh: {
    title: "OAZIS 条款和条件",
    text: `
1. 简介
欢迎来到 OAZIS。注册或登录即表示您确认已阅读并同意这些条款。

2. 会员费（关键）
2.1. 会员资格需要支付 4,700 卢旺达法郎 (RWF)。
2.2. 4,700 RWF 是严格不可退还的会员费。
2.3. 它不是押金、储蓄或投资。在任何情况下均不可提取、转让或退还。
2.4. 付款授予会员服务访问权。

3. 每日奖励计划
3.1. 符合条件的会员有权获得每天 300 RWF 的奖励。
3.2. 奖励是酌情决定的，取决于平台的合法运营和资金可用性。
3.3. 奖励不是保证的投资回报。

4. 推荐奖励计划
4.1. OAZIS 为每个符合条件的推荐提供 850 RWF 的奖励。
4.2. 欺诈、自我推荐和重复账户将导致立即终止且不退款。
4.3. 验证后，奖励将计入您的收益余额。

5. 收益和提款
5.1. 4,700 RWF 费用永远不会成为可提取余额的一部分。
5.2. 提款受最低门槛和验证的约束。

6. 平台关闭（关键）
6.1. OAZIS 保留随时以任何理由根据负责团队的决定暂停、修改或永久关闭平台的绝对权利。
6.2. 如果关闭，不可退还的 4,700 RWF 会员费将不予退还。
6.3. 会员承认参与数字平台涉及运营和财务风险。
6.4. 请勿使用您无法承受损失的资金参与。

7. 数据与隐私
7.1. OAZIS 遵守卢旺达第 058/2021 号个人数据保护法。

8. 确认
使用此平台即表示您自愿同意这些条款，承认不可退还的费用以及平台关闭的风险。
    `
  },
  de: {
    title: "OAZIS Allgemeine Geschäftsbedingungen",
    text: `
1. EINLEITUNG
Willkommen bei OAZIS. Mit der Registrierung oder Anmeldung bestätigen Sie, dass Sie diese Bedingungen gelesen und akzeptiert haben.

2. MITGLIEDSGEBÜHR (KRITISCH)
2.1. Die Mitgliedschaft erfordert eine Zahlung von 4.700 RWF.
2.2. Die 4.700 RWF sind eine STRENG NICHT ERSTATTUNGSFÄHIGE Mitgliedsgebühr.
2.3. Es ist KEINE Einzahlung, Ersparnis oder Investition. Sie kann unter keinen Umständen zurückgezogen oder erstattet werden.
2.4. Die Zahlung gewährt Zugang zu den Mitgliedsdiensten.

3. TÄGLICHES BELOHNUNGSPROGRAMM
3.1. Berechtigte Mitglieder haben Anspruch auf eine tägliche Belohnung von 300 RWF.
3.2. Belohnungen sind diskretionär und abhängig von der Verfügbarkeit von Mitteln.
3.3. Belohnungen sind KEINE garantierten Investitionsrenditen.

4. EMPFEHLUNGSPROGRAMM
4.1. OAZIS bietet eine Belohnung von 850 RWF für jede qualifizierte Empfehlung.
4.2. Betrug und doppelte Konten führen zur sofortigen Kündigung ohne Rückerstattung.
4.3. Belohnungen werden nach Überprüfung gutgeschrieben.

5. EINNAHMEN UND AUSZAHLUNGEN
5.1. Die Gebühr von 4.700 RWF ist NIEMALS Teil des auszahlbaren Guthabens.
5.2. Auszahlungen unterliegen Mindestschwellenwerten und Überprüfungen.

6. SCHLIESSUNG DER PLATTFORM (KRITISCH)
6.1. OAZIS behält sich das absolute Recht vor, die Plattform jederzeit und aus jedem Grund nach Ermessen des verantwortlichen Teams auszusetzen oder dauerhaft zu schließen.
6.2. Im Falle einer Schließung wird die nicht erstattungsfähige Mitgliedsgebühr von 4.700 RWF NICHT zurückerstattet.
6.3. Mitglieder erkennen an, dass die Teilnahme an einer digitalen Plattform operationelle und finanzielle Risiken birgt.
6.4. Beteiligen Sie sich nicht mit Geld, dessen Verlust Sie sich nicht leisten können.

7. DATEN UND DATENSCHUTZ
7.1. OAZIS entspricht dem ruandischen Gesetz Nr. 058/2021 zum Schutz personenbezogener Daten.

8. ANERKENNUNG
Durch die Nutzung dieser Plattform stimmen Sie diesen Bedingungen freiwillig zu und erkennen die nicht erstattungsfähige Gebühr sowie das Risiko einer Plattformschließung an.
    `
  }
};

type Language = 'en' | 'rw' | 'fr' | 'zh' | 'de';

export const Terms = () => {
  const navigate = useNavigate();
  const [lang, setLang] = useState<Language>('en');
  const t = TERMS_TEXT[lang];

  return (
    <div className="min-h-screen bg-app-bg p-4 sm:p-8">
      <div className="max-w-4xl mx-auto bg-app-card rounded-3xl shadow-card border border-app-border overflow-hidden">
        
        {/* Header */}
        <div className="bg-app-bg p-4 border-b border-app-border flex justify-between items-center">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-app-textMuted hover:text-brand-dark font-bold transition-colors">
            <ArrowLeft size={20} /> Back
          </button>
          
          <div className="flex items-center gap-2 text-brand-dark font-bold">
            <Globe size={20} />
            <select 
              value={lang} 
              onChange={(e) => setLang(e.target.value as Language)}
              className="bg-transparent font-bold outline-none cursor-pointer"
            >
              <option value="en">🇬🇧 English</option>
              <option value="rw">🇷🇼 Kinyarwanda</option>
              <option value="fr">🇫🇷 Français</option>
              <option value="zh">🇨🇳 中文</option>
              <option value="de">🇩🇪 Deutsch</option>
            </select>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-10 text-sm sm:text-base text-app-textMain whitespace-pre-wrap leading-relaxed">
          <h1 className="text-2xl sm:text-3xl font-bold mb-8 text-brand-dark">{t.title}</h1>
          {t.text}
        </div>

      </div>
    </div>
  );
};
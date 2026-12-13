import React, { useState, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Loader2, ArrowRight, User, Phone, Check, Globe, X } from 'lucide-react';
import { supabase } from '../lib/supabase';

const TERMS_TEXT = {
  en: {
    title: "OAZIS Terms and Conditions",
    text: `
1. INTRODUCTION AND NATURE OF THE PLATFORM
Welcome to OAZIS. These Terms and Conditions ("Terms") govern your access to and use of the OAZIS digital platform ("Platform"). By registering, accessing, or using the Platform, you ("Member", "User", or "You") acknowledge that you have read, understood, and voluntarily agreed to be bound by these Terms. OAZIS operates as a digital membership and rewards programme. It is not a bank, a microfinance institution, a savings and credit cooperative (SACCO), or a licensed investment broker. Your participation is entirely voluntary, and you must carefully review these Terms before making any financial commitment. If you do not agree with any part of these Terms, you must immediately cease using the Platform and refrain from registering.

2. MEMBERSHIP FEE AND NON-REFUNDABLE NATURE
2.1. To activate a membership account, you are required to pay a one-time membership fee of exactly Four Thousand Seven Hundred Rwandan Francs (4,700 RWF).
2.2. THIS 4,700 RWF IS STRICTLY A NON-REFUNDABLE MEMBERSHIP FEE. It is not a deposit, it is not a savings account, and it is not an investment principal. 
2.3. You explicitly acknowledge that under no circumstances—including but not limited to voluntary withdrawal, account termination, or platform closure—will this 4,700 RWF be refunded, returned, or transferred back to you. This fee compensates OAZIS for the administrative setup, server costs, and activation of your digital profile.
2.4. The membership fee is completely separate from your earnings balance. It is permanently locked and never enters your withdrawable balance.

3. DAILY REWARD PROGRAMME AND FUNDING
3.1. Eligible and approved Members may receive a daily reward of 300 RWF, subject to the active status of their account.
3.2. This daily reward is a discretionary promotional incentive. It is NOT an investment return, it is NOT interest, and it is NOT a guaranteed dividend. 
3.3. OAZIS operates this programme based on its available operational budget and lawful revenue streams (such as advertising and commercial partnerships). OAZIS makes no guarantee that the daily reward will be paid indefinitely. The programme may be paused, modified, or terminated at any time based on the financial sustainability of the platform.
3.4. You agree that you will not treat the daily reward as a guaranteed salary or a fixed financial return.

4. REFERRAL REWARD PROGRAMME AND ANTI-FRAUD
4.1. OAZIS offers a referral reward of 850 RWF for each genuine, unique individual who registers using your unique referral link and is subsequently approved by OAZIS administration.
4.2. Fraudulent activity, including the use of fake identities, automated scripts, duplicate IP addresses, or self-referrals, is strictly prohibited. 
4.3. In compliance with Rwandan anti-fraud laws, including Law No. 68/2018 of 30/08/2018 determining offences and penalties in general, OAZIS reserves the right to immediately freeze any account suspected of referral manipulation and withhold all associated rewards without the possibility of appeal.

5. EARNINGS, WITHDRAWALS, AND FINANCIAL SEPARATION
5.1. Your OAZIS account will clearly separate your non-refundable membership fee (4,700 RWF) from your accumulated earnings (Daily Rewards + Referral Rewards).
5.2. Withdrawals are exclusively permitted from your accrued earnings balance. The 4,700 RWF membership fee is permanently excluded from any withdrawal calculations.
5.3. Withdrawals are subject to a minimum threshold of 1,000 RWF and require successful identity verification. OAZIS reserves the right to delay withdrawals for security audits or fraud investigations.

6. PLATFORM CLOSURE, MODIFICATION, AND RISK DISCLOSURE
6.1. OAZIS reserves the absolute and unconditional right to suspend, modify, or permanently close the Platform at any time, for any reason, as determined solely by the team in charge.
6.2. You acknowledge that participating in digital platforms involves significant operational, technical, and financial risks. 
6.3. IN THE EVENT OF PLATFORM CLOSURE, THE 4,700 RWF MEMBERSHIP FEE WILL NOT BE RETURNED. 
6.4. You agree to only participate using funds you can afford to lose without affecting your livelihood.

7. REGULATORY DISCLOSURE (CRITICAL)
7.1. OAZIS IS NOT A LICENSED FINANCIAL INSTITUTION. 
7.2. OAZIS IS NOT REGISTERED WITH THE RWANDAN CAPITAL MARKET AUTHORITY (CMA) OR ANY RWANDAN STOCK MARKET REGULATOR. OAZIS does not offer securities, stocks, bonds, or regulated collective investment schemes.
7.3. This Platform does not constitute an offer to sell, or a solicitation of an offer to buy, any securities or financial instruments regulated by Law No. 01/2011 of 04/05/2011 regulating the capital market business in Rwanda, or Law No. 062/2021 of 14/10/2021 governing Collective Investment Schemes.
7.4. You are participating in a private digital membership and rewards programme, not a regulated financial market.

8. DATA PROTECTION AND PRIVACY
8.1. OAZIS collects personal data (including name, email, and phone number) strictly to operate the Platform and prevent fraud.
8.2. In compliance with Law No. 058/2021 of 13/10/2021 relating to the Protection of Personal Data and Privacy, your data will never be sold to third parties. You retain the right to request data deletion, subject to our legal obligation to retain certain transaction records.

9. FINAL ACKNOWLEDGEMENT
By checking the box, you confirm that you have read these extensive Terms, you understand that the 4,700 RWF is non-refundable, you accept the risks of platform closure, and you acknowledge that OAZIS is not a registered financial institution or stock market entity in Rwanda.
    `
  },
  rw: {
    title: "Amabwiriza n'Amasezerano ya OAZIS",
    text: `
1. INTANGIRIRO N'IMITERERE YA PLATFORM
Murakaza neza kuri OAZIS. Aya mabwiriza agenga uko ukoresha iyi platform. Kwiyandikisha bisobanura ko wemeye amabwiriza aya yose. OAZIS ntabwo ari banki, SACCO, cyangwa umuhuza w'ishoramari wemewe n'amategeko. Kugira uruhare ni ubushake bwawe.

2. UMUSANZU W'UBUNYAMURYANGO (NTASUBIZWA)
2.1. Kugira ngo ufungure konti, ugomba kwishyura 4,700 RWF rimwe gusa.
2.2. AYA MAFARANGA 4,700 RWF NTASUBIZWA NA GATO (Non-refundable). Ntabwo ari ingwate, cyangwa ishoramari.
2.3. Ntashobora kugarurwa ngo asubizwe, haba mu gihe uhagaritse cyangwa platform ifunze. Aya mafaranga yishyura serivisi zo kwiyandikisha no gukoresha sisitemu.

3. GAHUNDA Y'IMIHIGO YA BURI MUNSI
3.1. Abanyamuryango bemewe bahabwa 300 RWF ku munsi.
3.2. Iyi mihigo ntabwo ari inyungu y'ishoramari cyangwa inyungu ya banki. Ni impano y'urugendo.
3.3. Iyi gahunda ishobora guhagarikwa cyangwa guhindurwa igihe icyo ari cyo cyose bitewe n'uko platform ibona amafaranga.

4. GAHUNDA Y'IMIHIGO Y'ABAGUZWE (REFERRALS)
4.1. Uhabwa 850 RWF kuri buri muntu mushya wazanye wemewe na admin.
4.2. Uburiganya, kwiyandikisha inshuro nyinshi, cyangwa kubeshya ntibyemewe. Dukurikiza amategeko ya Law No. 68/2018 y'u Rwanda ku bijyanye n'uburiganya. Konti zifite ibimenyetso by'uburiganya zizahita zifungwa nta gusubizwa.

5. AMAFARANGA YINJIZWE N'UGUSOHOKA
5.1. Amafaranga 4,700 RWF ntashobora gusohoka. Ushobora gusohora gusa amafaranga winjiye (300 RWF na 850 RWF).
5.2. Gusohoka bisaba nibura 1,000 RWF.

6. GUFUNGA PLATFORM N'INGORANE
6.1. OAZIS ifite uburenganzira busesuye bwo gufunga platform igihe icyo ari cyo cyose, nta kubaza.
6.2. Niba platform ifunze, AMAFARANGA 4,700 RWF NTASUBIZWA.
6.3. Ntukoreshe amafaranga udashobora kwishyura ngo ubure.

7. AMATEGEKO Y'UBUZIMAMO N'ISHORAMARI (INGENZI)
7.1. OAZIS NTABWO ARI IKIGO CY'UBUZIMAMO GITEGANYIJWE N'AMATEGEKO.
7.2. OAZIS NTABWO YANDITSWE MU RUHAME RW'ISHORAMARI RY'U RWANDA (Capital Market Authority - CMA). Ntabwo itanga imigabane cyangwa ubundi buryo bw'ishoramari bukurikizwa n'amategeko (Law No. 01/2011 na Law No. 062/2021).
7.3. Uri mu gahunda y'ubunyamuryango n'imihigo, ntabwo uri mu ishoramari ryemewe n'amategeko.

8. IBANGA RY'AMAKURU
8.1. Dukoresha amakuru yawe (izina, email, telefoni) mu buryo bwemewe n'amategeko ya Law No. 058/2021 ku ibanga ry'amakuru.

9. KWEMERA
Uzuza akazu wemera ko 4,700 RWF itasubizwa, wemera ingorane zo gufunga platform, kandi wemera ko OAZIS itanditse mu kigo gishinzwe ishoramari mu Rwanda.
    `
  },
  fr: {
    title: "Termes et Conditions d'OAZIS",
    text: `
1. INTRODUCTION ET NATURE DE LA PLATEFORME
Bienvenue sur OAZIS. Ces Termes régissent votre accès à la plateforme. En vous inscrivant, vous acceptez ces conditions. OAZIS n'est pas une banque, une SACCO ou un courtier en investissement agréé. La participation est volontaire.

2. FRAIS D'ADHÉSION (NON REMBOURSABLES)
2.1. L'activation du compte nécessite le paiement unique de 4 700 RWF.
2.2. CES 4 700 RWF SONT STRICTEMENT NON REMBOURSABLES. Ce n'est ni un dépôt, ni une épargne.
2.3. Ce montant ne sera jamais remboursé, même en cas de fermeture de la plateforme. Il couvre les frais administratifs et techniques.

3. PROGRAMME DE RÉCOMPENSE QUOTIDIENNE
3.1. Les membres éligibles reçoivent 300 RWF par jour.
3.2. Ce n'est PAS un retour sur investissement ni un intérêt bancaire. C'est un programme promotionnel.
3.3. OAZIS peut suspendre ce programme à tout moment selon sa situation financière.

4. PROGRAMME DE PARRAINAGE
4.1. OAZIS offre 850 RWF pour chaque parrainage qualifié.
4.2. La fraude, les faux comptes et l'auto-parrainage sont strictement interdits. Conformément aux lois rwandaises (Law No. 68/2018 sur la fraude), les comptes suspects seront fermés sans remboursement.

5. GAINS ET RETRAITS
5.1. Les 4 700 RWF sont exclus du solde retirable.
5.2. Vous ne pouvez retirer que vos gains (quotidiens et de parrainage).
5.3. Le retrait minimum est de 1 000 RWF, sous réserve de vérification.

6. FERMETURE DE LA PLATEFORME ET RISQUES
6.1. OAZIS se réserve le droit absolu de fermer la plateforme à tout moment.
6.2. EN CAS DE FERMETURE, LES 4 700 RWF NE SERONT PAS REMBURSÉS.
6.3. Ne participez qu'avec de l'argent que vous pouvez vous permettre de perdre.

7. DIVULGATION RÉGLEMENTAIRE (CRITIQUE)
7.1. OAZIS N'EST PAS UNE INSTITUTION FINANCIÈRE AGRÉÉE.
7.2. OAZIS N'EST PAS ENREGISTRÉ AUPRÈS DE L'AUTORITÉ RWANDAISE DES MARCHÉS DE CAPITAUX (CMA). La plateforme n'offre pas de titres financiers réglementés par la loi n° 01/2011 ou la loi n° 062/2021 sur les fonds d'investissement collectifs.
7.3. Il s'agit d'un programme privé de fidélité, pas d'un marché financier.

8. PROTECTION DES DONNÉES
8.1. Conformément à la loi n° 058/2021 sur la protection des données, vos informations ne seront jamais vendues à des tiers.

9. RECONNAISSANCE
En cochant la case, vous acceptez ces conditions, les frais non remboursables et le risque de fermeture.
    `
  },
  zh: {
    title: "OAZIS 条款和条件",
    text: `
1. 平台介绍与性质
欢迎来到 OAZIS。本条款管辖您对平台的使用。注册即表示您接受这些条款。OAZIS 不是银行、SACCO 或持牌投资经纪商。参与完全出于自愿。

2. 会员费（不可退还）
2.1. 激活账户需要一次性支付 4,700 卢旺达法郎 (RWF)。
2.2. 此 4,700 RWF 是严格不可退还的会员费。它不是押金，也不是储蓄或投资本金。
2.3. 在任何情况下（包括您自愿退出或平台关闭），这笔费用均不予退还。它用于支付数字资料激活和管理成本。

3. 每日奖励计划
3.1. 符合条件的会员每天可获得 300 RWF 的奖励。
3.2. 这不是投资回报，也不是银行利息，而是促销奖励。
3.3. OAZIS 可根据平台的财务可持续性，随时暂停或修改该计划。

4. 推荐奖励计划（反欺诈）
4.1. 每成功推荐一名合格的新用户，您可获得 850 RWF。
4.2. 严禁欺诈、虚假账户和自我推荐。根据卢旺达《第 68/2018 号欺诈惩罚法》，涉嫌欺诈的账户将被立即冻结且不予退款。

5. 收益与提现
5.1. 4,700 RWF 会员费永久锁定，不可提现。
5.2. 您只能提取累积的收益（每日奖励和推荐奖励）。
5.3. 最低提现金额为 1,000 RWF，并需通过身份验证。

6. 平台关闭与风险
6.1. OAZIS 保留随时暂停或永久关闭平台的绝对权利。
6.2. 若平台关闭，4,700 RWF 会员费将不予退还。
6.3. 请仅使用您能承受损失的资金参与。

7. 监管披露（关键）
7.1. OAZIS 不是持牌金融机构。
7.2. OAZIS 未在卢旺达资本市场管理局 (CMA) 或其他股票市场监管机构注册。本平台不提供受《第 01/2011 号资本市场法》或《第 062/2021 号集合投资计划法》监管的任何证券或金融工具。
7.3. 这是一个私人数字会员和奖励计划，不是受监管的金融市场。

8. 数据保护
8.1. 根据卢旺达《第 058/2021 号个人数据保护法》，您的个人信息绝不会出售给第三方。

9. 最终确认
勾选此框即表示您已阅读并接受这些条款，理解费用不可退还，并承认 OAZIS 不是受监管的金融机构。
    `
  },
  de: {
    title: "OAZIS Allgemeine Geschäftsbedingungen",
    text: `
1. EINLEITUNG UND ART DER PLATTFORM
Willkommen bei OAZIS. Diese Bedingungen regeln Ihre Nutzung. Mit der Registrierung akzeptieren Sie diese. OAZIS ist keine Bank, keine SACCO und kein lizenzierter Investmentbroker. Die Teilnahme ist freiwillig.

2. MITGLIEDSGEBÜHR (NICHT ERSTATTUNGSFÄHIG)
2.1. Die Aktivierung erfordert eine einmalige Zahlung von 4.700 RWF.
2.2. DIESE 4.700 RWF SIND STRENG NICHT ERSTATTUNGSFÄHIG. Es ist keine Einzahlung, kein Sparguthaben und kein Investitionskapital.
2.3. Diese Gebühr wird unter keinen Umständen (auch nicht bei Kontoschließung oder Plattformschließung) zurückerstattet. Sie deckt administrative und technische Kosten.

3. TÄGLICHES BELOHNUNGSPROGRAMM
3.1. Berechtigte Mitglieder erhalten 300 RWF pro Tag.
3.2. Dies ist KEINE Investitionsrendite und KEINE Bankzinsen. Es ist ein Werbeprogramm.
3.3. OAZIS kann dieses Programm jederzeit basierend auf der finanziellen Nachhaltigkeit aussetzen.

4. EMPFEHLUNGSPROGRAMM (BETRUGSBEKÄMPFUNG)
4.1. OAZIS bietet 850 RWF für jede qualifizierte Empfehlung.
4.2. Betrug, gefälschte Konten und Selbstempfehlungen sind verboten. Gemäß dem ruandischen Gesetz Nr. 68/2018 zur Betrugsbekämpfung werden verdächtige Konten sofort ohne Rückerstattung gesperrt.

5. EINNAHMEN UND AUSZAHLUNGEN
5.1. Die 4.700 RWF sind dauerhaft gesperrt und nicht abhebbar.
5.2. Sie können nur Ihre Einnahmen (tägliche und Empfehlungsbelohnungen) abheben.
5.3. Die Mindestauszahlung beträgt 1.000 RWF.

6. SCHLIESSUNG DER PLATTFORM UND RISIKEN
6.1. OAZIS behält sich das absolute Recht vor, die Plattform jederzeit zu schließen.
6.2. BEI SCHLIESSUNG WERDEN DIE 4.700 RWF NICHT ERSTATTET.
6.3. Beteiligen Sie sich nur mit Geld, dessen Verlust Sie sich leisten können.

7. REGULATORISCHE OFFENLEGUNG (KRITISCH)
7.1. OAZIS IST KEIN LIZENZIERTES FINANZINSTITUT.
7.2. OAZIS IST NICHT BEI DER RUANDISCHEN KAPITALMARKTBEHÖRDE (CMA) REGISTRIERT. Die Plattform bietet keine Wertpapiere an, die dem Gesetz Nr. 01/2011 oder Nr. 062/2021 über Investmentfonds unterliegen.
7.3. Dies ist ein privates digitales Mitgliedschaftsprogramm, kein regulierter Finanzmarkt.

8. DATENSCHUTZ
8.1. Gemäß dem Gesetz Nr. 058/2021 zum Schutz personenbezogener Daten werden Ihre Daten niemals an Dritte verkauft.

9. ANERKENNUNG
Durch Ankreuzen des Kästchens akzeptieren Sie diese Bedingungen und das Risiko einer Plattformschließung.
    `
  }
};

type Language = 'en' | 'rw' | 'fr' | 'zh' | 'de';

export const Register: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Terms Modal State
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [lang, setLang] = useState<Language>('zh'); // Default is Chinese
  const [hasScrolledToBottom, setHasScrolledToBottom] = useState(false);
  const termsScrollRef = useRef<HTMLDivElement>(null);

  const refCode = searchParams.get('ref');
  const navigate = useNavigate();

  const handleScroll = () => {
    if (termsScrollRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = termsScrollRef.current;
      if (scrollTop + clientHeight >= scrollHeight - 20) {
        setHasScrolledToBottom(true);
      }
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!acceptedTerms) {
      setError('You must accept the Terms and Conditions to create an account.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let referrerId = null;
      if (refCode) {
        const { data } = await supabase.rpc('get_referrer_id', { ref_code: refCode });
        if (data) referrerId = data;
      }

      const { error } = await supabase.auth.signUp({
        email: email.toLowerCase().trim(),
        password,
        options: {
          data: {
            full_name: fullName,
            phone: phone,
            referred_by: referrerId,
          },
          emailRedirectTo: `${window.location.origin}/verify-email`,
        },
      });

      if (error) throw error;
      console.log('Registration successful! Check email.');
      navigate('/login');
    } catch (err: any) {
      setError(err.message || 'Failed to register.');
    } finally {
      setLoading(false);
    }
  };

  const t = TERMS_TEXT[lang];

  return (
    <div className="min-h-screen flex items-center justify-center bg-app-bg p-4 sm:p-6">
      <div className="w-full max-w-md bg-app-card p-5 sm:p-8 rounded-3xl shadow-card border border-app-border">
        
        <div className="text-center mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-app-textMain mb-1">Create Account</h2>
          {refCode ? (
            <p className="text-status-success text-xs sm:text-sm font-semibold">🎉 You were invited by a friend!</p>
          ) : (
            <p className="text-app-textMuted text-xs sm:text-sm">Join OAZIS and start building your future.</p>
          )}
        </div>

        {error && <div className="bg-red-50 text-red-600 p-3 rounded-xl mb-4 text-xs sm:text-sm">{error}</div>}

        <form onSubmit={handleRegister} className="flex flex-col gap-3">
          
          <div className="relative flex items-center">
            <User className="absolute left-3.5 text-app-textMuted" size={16} />
            <input type="text" placeholder="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} required className="w-full bg-app-bg border border-app-border rounded-xl pl-10 pr-4 py-2.5 text-sm text-app-textMain focus:ring-2 focus:ring-brand-lime outline-none" />
          </div>

          <div className="relative flex items-center">
            <Mail className="absolute left-3.5 text-app-textMuted" size={16} />
            <input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full bg-app-bg border border-app-border rounded-xl pl-10 pr-4 py-2.5 text-sm text-app-textMain focus:ring-2 focus:ring-brand-lime outline-none" />
          </div>

          <div className="relative flex items-center">
            <Phone className="absolute left-3.5 text-app-textMuted" size={16} />
            <input type="tel" placeholder="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} required className="w-full bg-app-bg border border-app-border rounded-xl pl-10 pr-4 py-2.5 text-sm text-app-textMain focus:ring-2 focus:ring-brand-lime outline-none" />
          </div>

          <div className="relative flex items-center">
            <Lock className="absolute left-3.5 text-app-textMuted" size={16} />
            <input type={showPassword ? 'text' : 'password'} placeholder="Password (Min 6 chars)" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} className="w-full bg-app-bg border border-app-border rounded-xl pl-10 pr-10 py-2.5 text-sm text-app-textMain focus:ring-2 focus:ring-brand-lime outline-none" />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 text-app-textMuted">
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {/* SIMPLIFIED TERMS CHECKBOX */}
          <div className="bg-app-bg p-4 rounded-xl border border-app-border mt-2 flex items-center gap-3">
            <div className="relative flex items-center justify-center">
              <input 
                type="checkbox" 
                id="accept-terms"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="peer appearance-none w-6 h-6 border-2 border-app-textMuted rounded-md checked:bg-brand-dark checked:border-brand-dark transition-all cursor-pointer"
              />
              <Check size={16} className="absolute text-white opacity-0 peer-checked:opacity-100 pointer-events-none" />
            </div>
            <label htmlFor="accept-terms" className="text-sm text-app-textMuted cursor-pointer select-none">
              I accept the{' '}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setIsTermsOpen(true);
                }}
                className="text-brand-dark font-bold underline hover:text-brand-lime"
              >
                Terms and Conditions
              </button>
            </label>
          </div>

          <button 
            type="submit" 
            disabled={loading || !acceptedTerms} 
            className="w-full bg-brand-dark text-white py-3.5 rounded-xl text-sm font-bold mt-2 flex justify-center items-center gap-2 hover:bg-opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : <>Sign Up <ArrowRight size={18} /></>}
          </button>
        </form>

        <p className="text-center text-app-textMuted text-xs mt-6">
          Already have an account? <Link to="/login" className="text-brand-dark font-bold hover:underline">Log in</Link>
        </p>
      </div>

      {/* FULL SCREEN TERMS MODAL */}
      {isTermsOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-sm p-2 sm:p-4">
          <div className="bg-app-card w-full max-w-3xl h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden">
            
            <div className="bg-app-bg p-4 border-b border-app-border flex justify-between items-center">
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
              <button onClick={() => setIsTermsOpen(false)} className="p-2 bg-app-card rounded-full text-app-textMuted hover:text-red-500 transition-colors">
                <X size={20} />
              </button>
            </div>

            <div 
              ref={termsScrollRef}
              onScroll={handleScroll}
              className="flex-1 overflow-y-auto p-6 text-sm text-app-textMain whitespace-pre-wrap leading-relaxed bg-white"
            >
              <h1 className="text-2xl font-bold mb-6 text-brand-dark">{t.title}</h1>
              {t.text}
              <div className="h-10"></div>
            </div>

            <div className="p-4 bg-app-bg border-t border-app-border flex justify-between items-center">
              <p className="text-xs text-app-textMuted hidden sm:block">Scroll to the bottom to enable acceptance inside this modal.</p>
              <button 
                onClick={() => {
                  if (hasScrolledToBottom) {
                    setAcceptedTerms(true);
                    setIsTermsOpen(false);
                  }
                }}
                disabled={!hasScrolledToBottom}
                className="w-full sm:w-auto px-6 py-3 bg-brand-dark text-white rounded-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {hasScrolledToBottom ? 'I Accept Terms' : 'Scroll to Bottom'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
import { useState } from 'react'
import { Banknote, Check, ChevronDown, CreditCard, Eye, EyeOff, Landmark, LockKeyhole, ShieldCheck, Smartphone, WalletCards } from 'lucide-react'
import { FormField } from '../common/FormField'
import { formatPrice } from '../../data/products'
import googlePayLogo from '../../assets/payments/google-pay.png'
import phonePeLogo from '../../assets/payments/phonepe.png'
import bhimLogo from '../../assets/payments/bhim.png'
import visaLogo from '../../assets/payments/visa.png'
import paytmLogo from '../../assets/payments/paytm.png'
import ruPayLogo from '../../assets/payments/rupay.png'
import upiLogo from '../../assets/payments/upi.png'

function UpiLogo() {
  return <img className="upi-brand-logo" src={upiLogo} alt="UPI — Unified Payments Interface" />
}

const upiApps = [
  { name: 'PhonePe', logo: phonePeLogo, color: 'phonepe' },
  { name: 'Google Pay', logo: googlePayLogo, color: 'gpay' },
  { name: 'Paytm', logo: paytmLogo, color: 'paytm' },
  { name: 'BHIM', logo: bhimLogo, color: 'bhim' },
  { name: 'Other UPI', mark: 'UPI', color: 'other' },
]
const banks = [
  { name: 'State Bank of India', short: 'SBI', color: 'sbi' },
  { name: 'HDFC Bank', short: 'HDFC', color: 'hdfc' },
  { name: 'ICICI Bank', short: 'ICICI', color: 'icici' },
  { name: 'Axis Bank', short: 'AXIS', color: 'axis' },
  { name: 'Kotak Mahindra Bank', short: 'KOTAK', color: 'kotak' },
  { name: 'Punjab National Bank', short: 'PNB', color: 'pnb' },
]
const wallets = [
  { name: 'Paytm', logo: paytmLogo, color: 'paytm' },
  { name: 'Amazon Pay', mark: 'a', color: 'amazon' },
  { name: 'PhonePe', logo: phonePeLogo, color: 'phonepe' },
  { name: 'MobiKwik', mark: 'M', color: 'mobikwik' },
]
const cardNetworks = ['visa', 'mastercard', 'rupay', 'amex']
const formatCardNumber = (value) => value.replace(/\D/g, '').slice(0, 19).replace(/(.{4})/g, '$1 ').trim()
const isLuhnValid = (value) => {
  const digits = value.replace(/\D/g, '')
  if (digits.length < 13 || digits.length > 19) return false
  let sum = 0
  let doubleDigit = false
  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index])
    if (doubleDigit) { digit *= 2; if (digit > 9) digit -= 9 }
    sum += digit
    doubleDigit = !doubleDigit
  }
  return sum % 10 === 0
}
const getCardBrand = (value) => {
  const digits = value.replace(/\D/g, '')
  if (/^4/.test(digits)) return 'Visa'
  if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(digits)) return 'Mastercard'
  if (/^3[47]/.test(digits)) return 'American Express'
  if (/^(6011|65)/.test(digits)) return 'Discover'
  if (/^(508|60|81|82)/.test(digits)) return 'RuPay'
  return ''
}

function CardNetworkLogo({ brand }) {
  const labels = { visa: 'Visa', mastercard: 'Mastercard', rupay: 'RuPay', amex: 'American Express' }
  if (brand === 'visa') return <img className="card-brand-logo image-logo" src={visaLogo} alt={labels[brand]} />
  if (brand === 'rupay') return <img className="card-brand-logo image-logo" src={ruPayLogo} alt={labels[brand]} />
  return <span className={`card-brand-logo card-brand-${brand}`} role="img" aria-label={labels[brand]}>
    {brand === 'mastercard' ? <><i className="mc-dot-one"/><i className="mc-dot-two"/><small>mastercard</small></> : brand === 'amex' ? <>AMERICAN<br/>EXPRESS</> : brand === 'rupay' ? <>RuPay<i className="rupay-chevron">›</i></> : <>VISA<i className="visa-swoosh"/></>}
  </span>
}

function ProviderMark({ name, mark, color, logo }) {
  if (logo) return <img className={`payment-provider-logo ${color}`} src={logo} alt={name} />
  return <span className={`payment-provider-mark ${color}`} aria-hidden="true">{mark}</span>
}

function UpiPanel({ upiApp, setUpiApp }) {
  const [mode, setMode] = useState('app')
  const [upiId, setUpiId] = useState('')
  const [checked, setChecked] = useState(false)
  const [validationMessage, setValidationMessage] = useState('')
  const checkUpiId = (event) => {
    const field = event.currentTarget.closest('.payment-panel-content')?.querySelector('[name="upiId"]')
    if (!field?.checkValidity()) { setChecked(false); setValidationMessage(field?.validationMessage || 'Enter a valid UPI ID.'); field?.reportValidity(); return }
    setValidationMessage('')
    setChecked(true)
  }

  return <div className="payment-panel-content" onInvalidCapture={(event) => setValidationMessage(event.target.validationMessage)} onInputCapture={() => setValidationMessage('')}>
    <div className="payment-detail-heading"><div><strong>Pay with UPI</strong><small>Choose an app or enter your UPI ID manually.</small></div><UpiLogo /></div>
    <div className="payment-mode-switch" role="group" aria-label="UPI payment option">
      <button type="button" aria-pressed={mode === 'app'} className={mode === 'app' ? 'is-active' : ''} onClick={() => setMode('app')}>Choose an app</button>
      <button type="button" aria-pressed={mode === 'manual'} className={mode === 'manual' ? 'is-active' : ''} onClick={() => setMode('manual')}>Enter UPI ID</button>
    </div>
    {mode === 'app' ? <>
      <div className="payment-provider-grid" role="radiogroup" aria-label="Choose a UPI app">{upiApps.map((app) => <label key={app.name} className={`payment-provider-option ${upiApp === app.name ? 'is-selected' : ''}`}><input type="radio" name="upiApp" value={app.name} checked={upiApp === app.name} onChange={() => setUpiApp(app.name)} required /><ProviderMark {...app} />{!app.logo && <span>{app.name}</span>}</label>)}</div>
      <p className="payment-instructions"><Smartphone size={15}/> {upiApp} selected. In this frontend demo, no app is opened and no payment request is sent.</p>
    </> : <>
      <div className="checkout-upi-entry"><FormField label="UPI ID" name="upiId" placeholder="e.g. name@okhdfcbank" required autoComplete="off" value={upiId} onChange={(event) => { setUpiId(event.target.value.trim()); setChecked(false); setValidationMessage('') }} pattern="[A-Za-z0-9._-]{2,256}@[A-Za-z]{2,64}" title="Enter a valid UPI ID, such as name@okhdfcbank."/><button type="button" className="payment-action-button" onClick={checkUpiId}>{checked ? <><Check size={15}/> Format OK</> : 'Verify UPI ID'}</button></div>
      <p className={`payment-feedback ${checked ? 'is-success' : ''}`} aria-live="polite">{validationMessage || (checked ? 'UPI ID format looks valid. No bank verification or payment request was made.' : 'Enter your UPI ID. It is checked locally and is not sent to a bank.')}</p>
    </>}
  </div>
}

function CardPanel() {
  const [cardNumber, setCardNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvv, setCvv] = useState('')
  const [cvvVisible, setCvvVisible] = useState(false)
  const [saveCard, setSaveCard] = useState(false)
  const [validationMessage, setValidationMessage] = useState('')
  const updateNumber = (event) => {
    const value = formatCardNumber(event.target.value)
    setCardNumber(value)
    const length = value.replace(/\D/g, '').length
    event.target.setCustomValidity(length === 0 || isLuhnValid(value) ? '' : 'Enter a valid card number. For this demo, use 4242 4242 4242 4242.')
  }
  const updateExpiry = (event) => {
    const digits = event.target.value.replace(/\D/g, '').slice(0, 4)
    const value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
    setExpiry(value)
    if (!digits) { event.target.setCustomValidity(''); return }
    if (digits.length < 4) { event.target.setCustomValidity('Enter expiry in MM/YY format.'); return }
    const month = Number(digits.slice(0, 2))
    const year = Number(digits.slice(2))
    const now = new Date()
    const valid = month >= 1 && month <= 12 && (year > now.getFullYear() % 100 || (year === now.getFullYear() % 100 && month >= now.getMonth() + 1))
    event.target.setCustomValidity(valid ? '' : 'Enter a valid expiry date in the future.')
  }
  const updateCvv = (event) => {
    const value = event.target.value.replace(/\D/g, '').slice(0, 4)
    setCvv(value)
    event.target.setCustomValidity(value.length === 0 || value.length >= 3 ? '' : 'Enter a 3 or 4 digit security code.')
  }
  return <div className="payment-panel-content" onInvalidCapture={(event) => setValidationMessage(event.target.validationMessage)} onInputCapture={() => setValidationMessage('')}>
    <div className="payment-detail-heading"><div><strong>Card information</strong><small>Use sample details only. No charge will be made.</small></div><span className="secure-mini"><LockKeyhole size={13}/> Secure</span></div>
    <div className="checkout-card-brands" aria-label="Accepted card networks">{cardNetworks.map((brand) => <CardNetworkLogo key={brand} brand={brand}/>)}</div>
    <FormField label="Cardholder name" name="cardholder" placeholder="Name as shown on card" required autoComplete="off" />
    <FormField label="Card number" name="cardNumber" placeholder="1234 5678 9012 3456" inputMode="numeric" required autoComplete="off" value={cardNumber} onChange={updateNumber} pattern="[0-9 ]{13,23}" title="Enter a valid 13 to 19 digit card number." />
    <p className="card-brand-feedback" aria-live="polite">{getCardBrand(cardNumber) ? `${getCardBrand(cardNumber)} card` : 'Visa · Mastercard · RuPay · American Express'}</p>
    <div className="form-row payment-card-row"><FormField label="Expiry date" name="cardExpiry" placeholder="MM/YY" required autoComplete="off" inputMode="numeric" value={expiry} onChange={updateExpiry} pattern="(0[1-9]|1[0-2])/[0-9]{2}" title="Enter a future date in MM/YY format."/><div className="cvv-field"><FormField label="CVV" name="cardCvv" placeholder="3 or 4 digits" type={cvvVisible ? 'text' : 'password'} inputMode="numeric" required autoComplete="off" value={cvv} onChange={updateCvv} pattern="[0-9]{3,4}" title="Enter a 3 or 4 digit security code."/><button type="button" className="cvv-visibility" aria-label={cvvVisible ? 'Hide security code' : 'Show security code'} onClick={() => setCvvVisible((visible) => !visible)}>{cvvVisible ? <EyeOff size={16}/> : <Eye size={16}/>}</button></div></div>
    <label className="save-card-option"><input type="checkbox" checked={saveCard} onChange={(event) => setSaveCard(event.target.checked)}/><span>Save card for future payments <small>(demo only; card details are not stored)</small></span></label>
    {validationMessage && <p className="payment-feedback is-error" role="alert">{validationMessage}</p>}
  </div>
}

function NetBankingPanel() {
  const [bank, setBank] = useState('')
  const [otherBank, setOtherBank] = useState('')
  const [message, setMessage] = useState('')
  const chooseBank = (event) => { setBank(event.target.value); setMessage('') }
  const continueToBank = () => {
    if (!bank) { setMessage('Choose a bank to continue.'); return }
    if (bank === 'other' && !otherBank) { setMessage('Select your bank from the list.'); return }
    const selected = bank === 'other' ? otherBank : bank
    setMessage(`${selected} selected. This demo will not redirect to a bank.`)
  }
  return <div className="payment-panel-content" onInvalidCapture={(event) => setMessage(event.target.validationMessage)} onInputCapture={() => setMessage('')}>
    <div className="payment-detail-heading"><div><strong>Choose your bank</strong><small>Select a popular bank or choose another bank below.</small></div><Landmark size={20}/></div>
    <div className="bank-provider-grid" role="radiogroup" aria-label="Popular banks">{banks.map((item) => <label key={item.name} className={`bank-provider-option ${bank === item.name ? 'is-selected' : ''}`}><input type="radio" name="bankChoice" value={item.name} checked={bank === item.name} onChange={chooseBank} required/><span className={`bank-provider-mark ${item.color}`}>{item.short}</span><span>{item.name}</span></label>)}<label className={`bank-provider-option ${bank === 'other' ? 'is-selected' : ''}`}><input type="radio" name="bankChoice" value="other" checked={bank === 'other'} onChange={chooseBank} required/><span className="bank-provider-mark other-bank">•••</span><span>Other bank</span></label></div>
    {bank === 'other' && <FormField label="Select another bank" name="otherBank" as="select" optionPrompt="Choose your bank" options={['Bank of Baroda','Canara Bank','Union Bank of India','IDFC FIRST Bank','IndusInd Bank','Yes Bank']} value={otherBank} onChange={(event) => { setOtherBank(event.target.value); setMessage('') }} required/>}
    <div className="payment-action-row"><p className="payment-feedback" aria-live="polite">{message || 'You will continue securely with your selected bank.'}</p><button type="button" className="payment-action-button" onClick={continueToBank}>Continue to Bank</button></div>
  </div>
}

function WalletPanel() {
  const [wallet, setWallet] = useState('')
  const [message, setMessage] = useState('Choose a wallet to continue.')
  const [continued, setContinued] = useState(false)
  return <div className="payment-panel-content" onInvalidCapture={(event) => setMessage(event.target.validationMessage)} onInputCapture={() => setMessage('')}>
    <div className="payment-detail-heading"><div><strong>Choose a wallet</strong><small>Select the wallet you want to use.</small></div><WalletCards size={20}/></div>
    <div className="payment-provider-grid wallet-provider-grid" role="radiogroup" aria-label="Choose a wallet">{wallets.map((item) => <label key={item.name} className={`payment-provider-option ${wallet === item.name ? 'is-selected' : ''}`}><input type="radio" name="walletProvider" value={item.name} checked={wallet === item.name} onChange={() => { setWallet(item.name); setContinued(false); setMessage(`${item.name} selected. No wallet app will be opened in this demo.`) }} required/><ProviderMark {...item}/>{!item.logo && <span>{item.name}</span>}</label>)}</div>
    <div className="payment-action-row"><p className={`payment-feedback ${continued ? 'is-success' : ''}`} aria-live="polite">{continued ? `${wallet} selected. No payment request was made.` : message}</p><button type="button" className="payment-action-button" disabled={!wallet} onClick={() => setContinued(true)}>{continued ? 'Selected' : 'Continue'}</button></div>
  </div>
}

function CashPanel({ payableTotal, handlingFee }) {
  return <div className="payment-panel-content cod-payment-content">
    <div className="payment-detail-heading"><div><strong>Cash on Delivery</strong><small>Pay in cash when your order arrives.</small></div><Banknote size={21}/></div>
    <p className="payment-instructions">Please keep the exact amount ready. Our delivery partner may call before arrival. No online payment is required for this option.</p>
    <div className="cod-payable-row"><span>COD handling charge</span><strong>{formatPrice(handlingFee)}</strong></div>
    <div className="cod-payable-row is-total"><span>Payable on delivery</span><strong>{formatPrice(payableTotal)}</strong></div>
  </div>
}

export function PaymentDetails({ value, onChange, payableTotal, handlingFee }) {
  const [upiApp, setUpiApp] = useState('PhonePe')
  const [termsError, setTermsError] = useState(false)
  const methods = [
    { value: 'upi', title: 'UPI Payment', subtitle: 'PhonePe, Google Pay, Paytm, BHIM', Icon: Smartphone, logos: <UpiLogo /> },
    { value: 'card', title: 'Credit / Debit Card', subtitle: 'Visa, Mastercard, RuPay, American Express', Icon: CreditCard, logos: <span className="method-card-logos">{cardNetworks.slice(0, 3).map((brand) => <CardNetworkLogo key={brand} brand={brand}/>)}</span> },
    { value: 'netbanking', title: 'Net Banking', subtitle: 'SBI, HDFC, ICICI, Axis, Kotak, PNB', Icon: Landmark, logos: null },
    { value: 'wallet', title: 'Wallet', subtitle: 'Paytm, Amazon Pay, PhonePe, MobiKwik', Icon: WalletCards, logos: null },
    { value: 'cod', title: 'Cash on Delivery', subtitle: 'Pay when your order arrives', Icon: Banknote, logos: null },
  ]
  return <div className="payment-details-component" onInvalidCapture={(event) => { if (event.target.name === 'paymentTerms') setTermsError(true) }}>
    <div className="checkout-payment-heading"><h2><span><CreditCard/></span>Payment Details</h2><span className="checkout-secure-label"><ShieldCheck size={15}/>100% Secure &amp; Encrypted</span></div>
    <p className="checkout-demo-alert"><LockKeyhole size={14}/> Demo checkout only. No payment is processed; use sample details only.</p>
    <div className="payment-accordion" role="radiogroup" aria-label="Payment method">
      {methods.map(({ value: method, title, subtitle, Icon, logos }) => {
        const expanded = value === method
        return <div className={`payment-method-item ${expanded ? 'is-expanded' : ''}`} key={method}>
          <label className="payment-method-toggle" aria-expanded={expanded}>
            <input type="radio" name="payment" value={method} checked={expanded} onChange={() => onChange(method)}/>
            <span className="checkout-radio-dot"/>
            <span className="payment-method-icon"><Icon size={19}/></span>
            <span className="payment-method-copy"><strong>{title}</strong><small>{subtitle}</small></span>
            {logos && <span className="payment-method-logos">{logos}</span>}
            {method === 'cod' && <span className="cod-fee-badge">₹{handlingFee} fee</span>}
            <ChevronDown className="payment-method-chevron" size={17}/>
          </label>
          <div className="payment-accordion-panel" aria-hidden={!expanded}><div className="payment-accordion-inner"><fieldset className="payment-panel-fieldset" disabled={!expanded}>{method === 'upi' ? <UpiPanel upiApp={upiApp} setUpiApp={setUpiApp}/> : method === 'card' ? <CardPanel/> : method === 'netbanking' ? <NetBankingPanel/> : method === 'wallet' ? <WalletPanel/> : <CashPanel payableTotal={payableTotal} handlingFee={handlingFee}/>}</fieldset></div></div>
        </div>
      })}
    </div>
    <label className="payment-terms"><input type="checkbox" name="paymentTerms" required onChange={() => setTermsError(false)}/><span>I agree to the <strong>Terms &amp; Conditions</strong> and understand this is a frontend demo. No payment will be collected.</span></label>
    {termsError && <p className="payment-feedback is-error" role="alert">Please agree to the Terms &amp; Conditions to complete checkout.</p>}
  </div>
}

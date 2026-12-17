import { useState } from 'react'
import { AuthForm } from '../components/forms/AuthForm'

export function RegisterPage() { const [done, setDone] = useState(false); return <AuthForm eyebrow="MAKE YOURSELF AT HOME" title={<>Come on<br /><em>in.</em></>} copy="Create a demo account to explore the flow." done={done} setDone={setDone} submitLabel="Create demo account" success="Your demo account is ready for this session." linkText="Already have an account?" linkLabel="Sign in" linkTo="/login" register loginVisual /> }

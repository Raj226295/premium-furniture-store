

import { useState } from 'react'
import { AuthForm } from '../components/forms/AuthForm'

export function LoginPage() { const [done, setDone] = useState(false); return <AuthForm eyebrow="WELCOME BACK" title={<>Good to see<br /><em>you again.</em></>} copy="Sign in to this demo storefront." done={done} setDone={setDone} submitLabel="Sign in" success="You are signed in for this demo session." linkText="New around here?" linkLabel="Create an account" linkTo="/register" loginVisual /> }

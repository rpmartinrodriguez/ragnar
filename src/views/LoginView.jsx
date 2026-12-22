import React, { useState } from 'react';
import { Lock, Mail, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { getAuth, signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';

// Las bandas y líneas comparten la misma trayectoria para conservar la forma
// en la portada horizontal y en el encabezado compacto del celular.
function TrainingWave() {
  return (
    <svg className="ragnar-wave" viewBox="0 0 900 400" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="ragnar-light" x1="0" y1="0" x2="1" y2=".3">
          <stop stopColor="#ad7b02"/><stop offset=".35" stopColor="#ffdf47"/>
          <stop offset=".78" stopColor="#facc15"/><stop offset="1" stopColor="#fff2a4"/>
        </linearGradient>
      </defs>
      <path fill="#292c33" d="M0 54 C280 410 480 -42 900 28 L900 400 H0Z"/>
      <path fill="#42454a" d="M0 96 C290 410 500 -10 900 54 L900 400 H0Z"/>
      <path fill="#826007" d="M0 124 C310 408 530 8 900 82 L900 400 H0Z"/>
      <path fill="url(#ragnar-light)" d="M0 138 C300 412 540 25 900 97 L900 400 H0Z"/>
      <path fill="#121419" d="M0 186 C292 421 645 69 900 141 L900 400 H0Z"/>
      <g stroke="#ffdc52" fill="none" strokeWidth="1.15">
        {Array.from({ length: 13 }, (_, i) =>
          <path key={i} opacity={0.56 - i * 0.036}
            d={`M0 ${196 + 5*i} C292 ${433 - 4*i} 645 ${80 + i*18} 900 ${152 + i*11}`}/>)}
      </g>
    </svg>
  );
}

export default function LoginView({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetStatus, setResetStatus] = useState('');

  const resetPassword = async () => {
    const targetEmail = email.trim();
    if (!targetEmail) {
      setResetStatus('Ingresá primero el correo de tu cuenta.');
      return;
    }
    if (targetEmail.toLowerCase().endsWith('@ragnar.com')) {
      setResetStatus('El correo interno @ragnar.com no recibe mensajes. Consultá al entrenador si perdiste tu clave; la recuperación administrativa está pendiente de habilitar.');
      return;
    }
    setResetting(true);
    setResetStatus('');
    try {
      await sendPasswordResetEmail(getAuth(), targetEmail);
      setResetStatus('Si la cuenta existe, recibirás las instrucciones para crear una contraseña nueva.');
    } catch (err) {
      if (err.code === 'auth/too-many-requests') {
        setResetStatus('Hay demasiadas solicitudes. Intentá nuevamente más tarde.');
      } else {
        setResetStatus('No se pudo enviar el correo de recuperación. Revisá el correo y la configuración de Authentication.');
      }
    } finally {
      setResetting(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    const auth = getAuth();
    try {
      await signInWithEmailAndPassword(auth, email, password);
      onLoginSuccess(); 
    } catch (err) {
      const errors = {
        'auth/invalid-credential': 'El usuario o la contraseña no coinciden. Revisá tu correo y contraseña.',
        'auth/wrong-password': 'El usuario o la contraseña no coinciden. Revisá el acceso entregado por el entrenador.',
        'auth/user-not-found': 'El usuario o la contraseña no coinciden. Revisá el acceso entregado por el entrenador.',
        'auth/too-many-requests': 'Se realizaron demasiados intentos. Probá nuevamente más tarde.',
        'auth/network-request-failed': 'No se pudo conectar con Firebase. Revisá tu conexión a internet.',
        'auth/user-disabled': 'La cuenta se encuentra deshabilitada. Consultá al entrenador.',
        'auth/operation-not-allowed': 'El ingreso por correo y contraseña no está habilitado en este Firebase.',
        'auth/invalid-api-key': 'La configuración Firebase de esta versión no es válida.'
      };
      setError(errors[err?.code] || 'No se pudo iniciar sesión. Código: ' + (err?.code || 'desconocido'));
      setLoading(false);
    }
  };

  return (
    <main className="ragnar-login-shell">
      <div className="ragnar-access">
        <div className="ragnar-cover">
          <div className="ragnar-cover-logo">
            <img src="/logo.png" alt="Ragnar Training" width="56" height="56"/>
            <span>Elite coaching</span>
          </div>
          <div className="ragnar-wordmark" aria-hidden="true">RAGNAR<i>.</i><span>TRAINING</span></div>
          <TrainingWave/>
        </div>
        <section className="ragnar-signin" aria-labelledby="login-title">
          <div className="ragnar-signin-body">
            <h1 id="login-title">Iniciar sesión</h1>
            <p>Acceso para entrenadores y alumnos</p>
            <form onSubmit={handleLogin}>
              <label htmlFor="login-email">Correo electrónico</label>
              <div className="ragnar-login-field">
                <Mail size={19} aria-hidden="true"/>
                <input id="login-email" type="email" autoComplete="username" required
                  placeholder="tu@correo.com" value={email}
                  onChange={event => setEmail(event.target.value)} />
              </div>
              <label htmlFor="login-password">Contraseña</label>
              <div className="ragnar-login-field">
                <Lock size={19} aria-hidden="true"/>
                <input id="login-password" type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password" required placeholder="••••••••"
                  value={password} onChange={event => setPassword(event.target.value)} />
                <button type="button" onClick={() => setShowPassword(value => !value)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
                  {showPassword ? <EyeOff size={19}/> : <Eye size={19}/>}
                </button>
              </div>
              <button type="button" disabled={resetting} onClick={resetPassword} className="ragnar-recover">
                {resetting ? 'Enviando…' : '¿Olvidaste tu contraseña?'}
              </button>
              {resetStatus && <p className="ragnar-auth-info" role="status">{resetStatus}</p>}
              {error && <p className="ragnar-auth-error" role="alert">{error}</p>}
              <button className="ragnar-enter" type="submit" disabled={loading}>
                {loading ? 'Ingresando…' : <>Ingresar al panel <ArrowRight size={19}/></>}
              </button>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}

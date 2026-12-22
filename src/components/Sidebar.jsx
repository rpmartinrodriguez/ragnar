import React, { useEffect, useRef } from 'react';
import {
  LayoutDashboard, Users, Dumbbell, FolderSync, Settings, Bell, LogOut,
  Calendar, CreditCard, MessageSquare, X, KeyRound, Activity
} from 'lucide-react';

const groups = [
  [
    ['dashboard', 'Panel principal', LayoutDashboard],
    ['notifications', 'Notificaciones', Bell],
    ['community', 'Salón Ragnar', MessageSquare]
  ],
  [
    ['clients', 'Mis atletas', Users],
    ['followup', 'Seguimiento', Activity],
    ['access', 'Accesos alumnos', KeyRound],
    ['exercises', 'Ejercicios', Dumbbell],
    ['routines', 'Rutinas', FolderSync]
  ],
  [
    ['payments', 'Cobros', CreditCard],
    ['calendar', 'Agenda', Calendar],
    ['settings', 'Configuración', Settings]
  ]
];

export function Sidebar({ activeView, navigateTo, notificationCount = 0, onLogout, mobileOpen, onClose }) {
  const sidebar = useRef(null);
  const drawer = useRef(null);

  useEffect(() => {
    const dialog = drawer.current;
    if (!mobileOpen) {
      if (dialog.open) dialog.close();
      return;
    }
    // El diálogo nativo controla el foco, la tecla Escape y el fondo inactivo.
    const desktop = window.matchMedia('(min-width: 768px)');
    const closeOnResize = () => { if (desktop.matches) dialog.close(); };
    if (!dialog.open) dialog.showModal();
    closeOnResize();
    desktop.addEventListener('change', closeOnResize);
    return () => desktop.removeEventListener('change', closeOnResize);
  }, [mobileOpen]);

  useEffect(() => {
    const root = mobileOpen ? drawer.current : sidebar.current;
    root?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' });
  }, [activeView, mobileOpen]);

  const contents = mobile => (
    <>
      <div className="rc-brand">
        <img src="/logo.png" alt="" width="46" height="46" />
        <div><strong>RAGNAR</strong><span>Coach panel</span></div>
        {mobile && <button type="button" onClick={onClose} aria-label="Cerrar menú"><X size={22}/></button>}
      </div>
      <nav className="rc-nav" aria-label="Menú del entrenador">
        {groups.map(items => (
          <div key={items[0][0]}>
            {items.map(([id, label, Icon]) => (
              <button key={id} type="button" aria-current={activeView === id ? 'page' : undefined}
                onClick={() => navigateTo(id)}>
                <Icon size={19} strokeWidth={1.9} aria-hidden="true"/>
                <span>{label}</span>
                {id === 'notifications' && notificationCount > 0 &&
                  <b aria-label={notificationCount + ' sin leer'}>{notificationCount > 99 ? '99+' : notificationCount}</b>}
              </button>
            ))}
          </div>
        ))}
      </nav>
      <div className="rc-signout">
        <button type="button" onClick={onLogout}><LogOut size={18}/> Cerrar sesión</button>
      </div>
    </>
  );

  return (
    <>
      <aside ref={sidebar} className="rc-sidebar">{contents(false)}</aside>
      <dialog ref={drawer} id="coach-menu" className="rc-drawer" aria-label="Menú del entrenador"
        onClose={onClose} onClick={event => {
          if (event.target === event.currentTarget && event.clientX > event.currentTarget.getBoundingClientRect().right) onClose();
        }}>
        {mobileOpen && contents(true)}
      </dialog>
    </>
  );
}

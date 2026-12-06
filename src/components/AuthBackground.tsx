/** Two distinct animated backgrounds: "login" = blue aurora with moving delivery routes; "signup" = brown cargo grid with rising parcels. */
const AuthBackground = ({ mode }: { mode: 'login' | 'signup' }) => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
    <div className={`absolute inset-0 transition-opacity duration-1000 ${mode === 'login' ? 'opacity-100' : 'opacity-0'}`}>
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-primary/5" />
      <div className="auth-blob w-96 h-96 bg-primary/25 -top-24 -right-24" />
      <div className="auth-blob w-80 h-80 bg-primary/15 bottom-0 -left-20" style={{ animationDelay: '-8s' }} />
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 800" preserveAspectRatio="none">
        <path className="auth-route" d="M-20 650 C 100 560, 160 700, 260 560 S 380 380, 440 300" fill="none" stroke="hsl(var(--primary) / .35)" strokeWidth="2" />
        <path className="auth-route" style={{ animationDuration: '26s' }} d="M-20 200 C 80 280, 200 120, 300 220 S 400 420, 440 380" fill="none" stroke="hsl(var(--secondary) / .25)" strokeWidth="2" />
        {[[260, 560], [300, 220], [80, 620]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" fill="hsl(var(--primary) / .5)" className="animate-pulse" />)}
      </svg>
    </div>
    <div className={`absolute inset-0 transition-opacity duration-1000 ${mode === 'signup' ? 'opacity-100' : 'opacity-0'}`}>
      <div className="absolute inset-0 bg-gradient-to-tr from-secondary/15 via-background to-primary/10" />
      <div className="absolute inset-0 auth-grid [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
      <div className="auth-blob w-96 h-96 bg-secondary/25 -bottom-24 -right-16" />
      <div className="auth-blob w-72 h-72 bg-primary/15 top-10 -left-16" style={{ animationDelay: '-11s' }} />
      {Array.from({ length: 10 }).map((_, i) => (
        <span key={i} className={`auth-particle ${i % 2 ? 'bg-secondary/40' : 'bg-primary/40'}`}
          style={{ left: `${(i * 37) % 100}%`, animationDuration: `${14 + (i % 4) * 4}s`, animationDelay: `-${i * 2.3}s` }} />
      ))}
    </div>
  </div>
);

export default AuthBackground;

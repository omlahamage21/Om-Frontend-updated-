import { ArrowRight, Sparkles } from 'lucide-react';

export default function ServiceCard({ service, Icon = Sparkles, color = 'from-primary to-emerald-400', onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="tilt-hover group relative p-7 rounded-2xl bg-card border border-border shadow-card hover:shadow-elevated transition-all duration-500 overflow-hidden cursor-pointer hover:-translate-y-1 block text-left"
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-0 group-hover:opacity-[0.04] transition-opacity duration-500`} />
      <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center mb-5 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
        <Icon className="w-7 h-7 text-primary-foreground" />
      </div>
      <h3 className="font-display text-xl font-semibold text-foreground mb-3">{service.title}</h3>
      <p className="text-muted-foreground text-sm leading-relaxed">{service.shortDescription}</p>
      <div className="mt-4 inline-flex items-center gap-2 text-sm text-primary font-medium">
        <span>View Details</span>
        <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
      </div>
    </button>
  );
}


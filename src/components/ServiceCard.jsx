import { Sparkles } from 'lucide-react';

export default function ServiceCard({
  title,
  description,
  Icon = Sparkles,
  color = 'from-primary to-emerald-400',
  onClick,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative flex h-full cursor-pointer flex-col rounded-xl border border-slate-100 bg-white p-6 text-left shadow-lg shadow-slate-900/5 transition-all duration-300 ease-in-out hover:-translate-y-1 hover:shadow-2xl md:p-8"
    >
      <div className={`mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br ${color} shadow-sm shadow-slate-900/10 transition-transform duration-300 ease-in-out group-hover:scale-105`}>
        <Icon className="h-6 w-6 text-white" />
      </div>

      <h3 className="text-xl font-bold tracking-tight text-gray-900">{title}</h3>
      <p className="mt-3 text-sm leading-relaxed text-gray-600 md:text-base">{description}</p>

      <span className="mt-6 inline-flex items-center text-sm font-medium text-emerald-600 transition-all duration-300 ease-in-out group-hover:translate-x-1 group-hover:text-emerald-700">
        Read More &rarr;
      </span>
    </button>
  );
}


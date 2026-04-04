import { useState } from 'react';
import { Search, Star, MapPin, Clock, Heart, Filter } from 'lucide-react';

const providers = [
  { id: 1, name: 'Sunshine Kids Academy', rating: 4.9, trust: 96, location: 'San Jose, CA', hours: '7am-6pm', capacity: 12, type: 'Daycare Center', fav: false },
  { id: 2, name: 'Little Explorers Montessori', rating: 4.7, trust: 92, location: 'Cupertino, CA', hours: '8am-5pm', capacity: 8, type: 'Montessori', fav: false },
  { id: 3, name: 'Happy Hearts Home Care', rating: 4.8, trust: 94, location: 'Santa Clara, CA', hours: '6:30am-6:30pm', capacity: 6, type: 'Home-based', fav: true },
  { id: 4, name: 'Bright Futures Learning', rating: 4.6, trust: 89, location: 'Milpitas, CA', hours: '7:30am-5:30pm', capacity: 15, type: 'Daycare Center', fav: false },
  { id: 5, name: 'Tiny Steps Preschool', rating: 4.5, trust: 88, location: 'Sunnyvale, CA', hours: '8am-4pm', capacity: 10, type: 'Preschool', fav: false },
];

const ChildcareSearch = () => {
  const [search, setSearch] = useState('');
  const [favorites, setFavorites] = useState<Set<number>>(new Set([3]));

  const filtered = providers.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.location.toLowerCase().includes(search.toLowerCase()));

  const toggleFav = (id: number) => {
    setFavorites(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-8">
      <div className="animate-fade-in mb-8">
        <h1 className="text-2xl font-bold text-foreground mb-4">Find Childcare Providers</h1>
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by name or location..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/30"
            />
          </div>
          <button className="px-4 py-3 rounded-lg border border-input bg-card hover:bg-muted transition-colors flex items-center gap-2 text-sm">
            <Filter className="w-4 h-4" /> Filters
          </button>
        </div>
      </div>

      <div className="grid gap-4">
        {filtered.map((p, i) => (
          <div key={p.id} className={`animate-slide-up stagger-${Math.min(i + 1, 4)} opacity-0 flex flex-col sm:flex-row sm:items-center justify-between p-5 rounded-xl border border-border bg-card card-hover gap-4`}>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-bold text-foreground">{p.name}</h3>
                <span className="px-2 py-0.5 rounded-full bg-accent text-accent-foreground text-xs font-medium">{p.type}</span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1"><Star className="w-3.5 h-3.5 text-warning fill-warning" /> {p.rating}</span>
                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {p.location}</span>
                <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {p.hours}</span>
                <span>Capacity: {p.capacity}</span>
              </div>
              <div className="mt-2">
                <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-success/10 text-success">Trust Score: {p.trust}%</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => toggleFav(p.id)} className="p-2 rounded-lg hover:bg-muted transition-colors">
                <Heart className={`w-5 h-5 ${favorites.has(p.id) ? 'fill-secondary text-secondary' : 'text-muted-foreground'}`} />
              </button>
              <button className="px-4 py-2 rounded-lg border border-border text-sm font-medium hover:bg-muted transition-colors">
                View Details
              </button>
              <button className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
                Contact
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChildcareSearch;


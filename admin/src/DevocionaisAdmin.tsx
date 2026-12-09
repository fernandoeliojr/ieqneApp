import React, { useState, useEffect } from 'react';
import { supabase } from './supabase';
import { Calendar } from 'lucide-react';

type Devocional = {
  id: string;
  data: string;
  titulo: string;
  texto: string;
  imagem_url: string;
};

export default function DevocionaisAdmin() {
  const [devocionais, setDevocionais] = useState<Devocional[]>([]);
  const [formData, setFormData] = useState({
    data: new Date().toISOString().slice(0, 10),
    titulo: '',
    texto: '',
    imagem_url: '',
  });

  useEffect(() => {
    void loadDevocionais();
  }, []);

  async function loadDevocionais() {
    const { data } = await supabase.from('devocionais').select('*').order('data', { ascending: false });
    setDevocionais(data || []);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from('devocionais').insert([formData]);
    if (error) {
      alert('Erro ao salvar: ' + error.message);
    } else {
      setFormData({ data: new Date().toISOString().slice(0, 10), titulo: '', texto: '', imagem_url: '' });
      void loadDevocionais();
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave} className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-white">Novo Devocional</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="relative">
            <input
              type="date"
              required
              value={formData.data}
              onChange={e => setFormData({ ...formData, data: e.target.value })}
              className="w-full bg-slate-950 text-white p-2 rounded pr-10"
            />
            <Calendar className="absolute right-2 top-2.5 text-white" size={16} />
          </div>
          <input type="text" placeholder="Título" required value={formData.titulo} onChange={e => setFormData({ ...formData, titulo: e.target.value })} className="bg-slate-950 text-white p-2 rounded" />
        </div>
        <textarea placeholder="Texto" required value={formData.texto} onChange={e => setFormData({ ...formData, texto: e.target.value })} className="w-full bg-slate-950 text-white p-2 rounded h-24" />
        <input type="url" placeholder="URL da Imagem" value={formData.imagem_url} onChange={e => setFormData({ ...formData, imagem_url: e.target.value })} className="w-full bg-slate-950 text-white p-2 rounded" />
        <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded">Salvar</button>
      </form>

      <div className="space-y-3">
        {devocionais.map(d => (
          <div key={d.id} className="bg-slate-900 p-4 rounded-lg text-white">
            <h3 className="font-bold">{d.titulo} ({d.data})</h3>
            <p className="text-sm text-slate-400">{d.texto}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

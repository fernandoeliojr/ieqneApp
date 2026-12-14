import React, { useState, useEffect } from 'react';
import { supabase } from './supabase';
import { Calendar } from 'lucide-react';
import { compressAndResizeImage } from './imageUtils';

type Devocional = {
  id: string;
  data: string;
  titulo: string;
  texto: string;
  imagem_url: string;
};

export default function DevocionaisAdmin() {
  const [devocionais, setDevocionais] = useState<Devocional[]>([]);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    data: new Date().toISOString().slice(0, 10),
    time: '09:00',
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

  function formatDisplayDate(dateStr: string) {
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return dateStr;
      return date.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateStr;
    }
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const compressed = await compressAndResizeImage(file);
      const fileName = `devocional-${Date.now()}-${Math.random().toString(36).substring(2, 8)}.jpg`;
      const { error: uploadError } = await supabase.storage
        .from('devocionais') // Assumindo que este bucket existe
        .upload(fileName, compressed);

      if (uploadError) {
        alert('Erro ao enviar imagem: ' + uploadError.message);
      } else {
        const { data: publicUrlData } = supabase.storage
          .from('devocionais')
          .getPublicUrl(fileName);
        setFormData(prev => ({ ...prev, imagem_url: publicUrlData.publicUrl }));
      }
    } catch (err: any) {
      alert('Erro ao comprimir/enviar imagem: ' + (err.message ?? err));
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Deseja realmente excluir este devocional?')) return;

    const { error } = await supabase.from('devocionais').delete().eq('id', id);
    if (error) {
      alert('Erro ao excluir: ' + error.message);
    } else {
      void loadDevocionais();
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();

    // Combinar data e hora para salvar como timestamp no banco
    const scheduledDateTime = `${formData.data}T${formData.time}:00`;

    const { error } = await supabase.from('devocionais').insert([{
      data: scheduledDateTime,
      titulo: formData.titulo,
      texto: formData.texto,
      imagem_url: formData.imagem_url
    }]);

    if (error) {
      alert('Erro ao salvar: ' + error.message);
    } else {
      setFormData({
        data: new Date().toISOString().slice(0, 10),
        time: '09:00',
        titulo: '',
        texto: '',
        imagem_url: ''
      });
      void loadDevocionais();
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave} className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-white">Novo Devocional</h2>
        <div className="grid grid-cols-3 gap-4">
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
          <input
            type="time"
            required
            value={formData.time}
            onChange={e => setFormData({ ...formData, time: e.target.value })}
            className="bg-slate-950 text-white p-2 rounded"
          />
          <input type="text" placeholder="Título" required value={formData.titulo} onChange={e => setFormData({ ...formData, titulo: e.target.value })} className="bg-slate-950 text-white p-2 rounded" />
        </div>
        <textarea placeholder="Texto (opcional)" value={formData.texto} onChange={e => setFormData({ ...formData, texto: e.target.value })} className="w-full bg-slate-950 text-white p-2 rounded h-32" />

        <div className="space-y-2">
          <label className="block text-sm text-slate-400">Imagem do Devocional</label>
          <div className="flex items-center gap-4">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              disabled={uploading}
              className="text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-500 cursor-pointer"
            />
            {uploading && <span className="text-sm text-indigo-400">Enviando...</span>}
            {formData.imagem_url && !uploading && <span className="text-sm text-emerald-400">✓ Imagem carregada</span>}
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-800">
          <button type="submit" disabled={uploading} className="bg-indigo-600 text-white px-4 py-2 rounded disabled:opacity-50">Salvar</button>
        </div>
      </form>

      <div className="space-y-3">
        {devocionais.map(d => {
          const isScheduled = new Date(d.data) > new Date();
          return (
            <div key={d.id} className="bg-slate-900 p-4 rounded-lg text-white flex justify-between items-start border border-slate-800">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold">{d.titulo}</h3>
                  {isScheduled && (
                    <span className="text-xs bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded">
                      Programado
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 mb-2">{formatDisplayDate(d.data)}</p>
                <p className="text-sm text-slate-300">{d.texto}</p>
              </div>
              <button
                onClick={() => void handleDelete(d.id)}
                className="text-rose-400 hover:text-rose-300 text-xs px-2 py-1 bg-rose-500/10 rounded"
              >
                Excluir
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

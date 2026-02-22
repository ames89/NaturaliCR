import React, { useState, useEffect } from 'react';
import { PROVINCES } from './Map/provinces';

export default function AdminPanel() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [selectedProvinceId, setSelectedProvinceId] = useState<string>('');
  const [selectedProvince, setSelectedProvince] = useState<any>(null);

  const [eventSaving, setEventSaving] = useState(false);
  const [provinceSaving, setProvinceSaving] = useState(false);

  const [cantonsArray, setCantonsArray] = useState<string[]>([]);
  const [newCanton, setNewCanton] = useState('');

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const res = await fetch('/api/auth/session');
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          setSession({ user: data.user });
        } else {
          window.location.href = '/login';
        }
      } else {
        window.location.href = '/login';
      }
    } catch (e) {
      window.location.href = '/login';
    }
    setLoading(false);
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/login';
  };

  const loadProvince = async (id: string) => {
    setSelectedProvinceId(id);
    if (!id) {
      setSelectedProvince(null);
      return;
    }
    const staticProv = PROVINCES.find((p) => p.id === id);
    if (staticProv) {
      const res = await fetch('/api/provinces');
      const provinces = await res.json();
      const data = provinces.find((p: any) => p.id === id);

      if (data) {
        setSelectedProvince(data);
        setCantonsArray(Array.isArray(data.cantons_list) ? data.cantons_list : []);
      } else {
        setSelectedProvince({
          id: staticProv.id,
          name: staticProv.name,
          limits_text: '',
          cantons_list: [],
        });
        setCantonsArray([]);
      }
    }
  };

  const handleEventSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setEventSaving(true);

    try {
      const formElement = e.currentTarget;
      const formData = new FormData(formElement);

      // 1. Subir imagen
      let imageUrl = null;
      const imageFile = formData.get('image') as File;

      if (imageFile && imageFile.size > 0) {
        const uploadData = new FormData();
        uploadData.append('file', imageFile);
        uploadData.append('upload_preset', import.meta.env.PUBLIC_CLOUDINARY_UPLOAD_PRESET || '');

        const cloudinaryUrl = import.meta.env.PUBLIC_CLOUDINARY_URL || '';

        if (!cloudinaryUrl || !import.meta.env.PUBLIC_CLOUDINARY_UPLOAD_PRESET) {
          throw new Error('Configura Cloudinary en tu archivo .env');
        }

        const uploadRes = await fetch(cloudinaryUrl, {
          method: 'POST',
          body: uploadData,
        });

        if (!uploadRes.ok) throw new Error('Error subiendo imagen a Cloudinary');

        const uploadResult = await uploadRes.json();
        imageUrl = uploadResult.secure_url;
      }

      // 2. Procesar logros
      const achievementsText = formData.get('achievements') as string;
      const achievements = achievementsText
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l.length > 0);

      // 3. Insertar
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.get('title'),
          start_year: parseInt(formData.get('start_year') as string),
          end_year: formData.get('end_year') ? parseInt(formData.get('end_year') as string) : null,
          category: formData.get('category'),
          description: formData.get('description'),
          achievements: achievements,
          image_url: imageUrl,
        })
      });

      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'Error insertando evento');
      }

      alert('Evento guardado exitosamente');
      formElement.reset();
    } catch (err: any) {
      alert('Error: ' + err.message);
      console.error(err);
    } finally {
      setEventSaving(false);
    }
  };

  const handleProvinceSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setProvinceSaving(true);
    try {
      const formData = new FormData(e.currentTarget);
      const limits = formData.get('limits_text') as string;

      const res = await fetch('/api/provinces', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedProvince.id,
          name: selectedProvince.name,
          limits_text: limits,
          cantons_list: cantonsArray,
        })
      });

      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'Error guardando provincia');
      }

      alert('Provincia y cantones guardados correctamente');
    } catch (err: any) {
      alert('Error: ' + err.message);
    } finally {
      setProvinceSaving(false);
    }
  };

  const addCanton = () => {
    const val = newCanton.trim();
    if (val) {
      setCantonsArray((prev) => [...prev, val]);
      setNewCanton('');
    }
  };

  const removeCanton = (index: number) => {
    setCantonsArray((prev) => prev.filter((_, i) => i !== index));
  };

  const handleCantonKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addCanton();
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-slate-500">Cargando...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800">Panel de Administración</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-600">{session?.user?.email || 'Usuario'}</span>
          <button
            onClick={handleLogout}
            className="text-sm font-medium text-red-500 hover:text-red-700"
          >
            Cerrar Sesión
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
        {/* Sección 1: Agregar Evento Histórico */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-6 flex items-center gap-2 text-xl font-semibold text-slate-800">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-history"
            >
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 12"></path>
              <path d="M3 3v9h9"></path>
              <path d="M12 7v5l4 2"></path>
            </svg>
            Agregar Evento Histórico
          </h2>

          <form onSubmit={handleEventSubmit} className="space-y-4">
            <div>
              <label htmlFor="title" className="mb-1 block text-sm font-medium text-slate-700">
                Título del Evento / Presidente
              </label>
              <input
                id="title"
                type="text"
                name="title"
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-2 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-green-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="start_year"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Año Inicio
                </label>
                <input
                  id="start_year"
                  type="number"
                  name="start_year"
                  required
                  className="w-full rounded-lg border border-slate-300 px-4 py-2 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label htmlFor="end_year" className="mb-1 block text-sm font-medium text-slate-700">
                  Año Fin (Opcional)
                </label>
                <input
                  id="end_year"
                  type="number"
                  name="end_year"
                  className="w-full rounded-lg border border-slate-300 px-4 py-2 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-green-500"
                />
              </div>
            </div>

            <div>
              <label htmlFor="category" className="mb-1 block text-sm font-medium text-slate-700">
                Categoría
              </label>
              <select
                id="category"
                name="category"
                className="w-full rounded-lg border border-slate-300 px-4 py-2 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-green-500"
              >
                <option value="Presidente">Presidente</option>
                <option value="Hito Histórico">Hito Histórico</option>
                <option value="Reforma Social">Reforma Social</option>
                <option value="Constitución">Constitución</option>
                <option value="Guerra Civil">Guerra Civil</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="description"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Descripción Breve
              </label>
              <textarea
                id="description"
                name="description"
                rows={3}
                required
                className="w-full resize-none rounded-lg border border-slate-300 px-4 py-2 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-green-500"
              ></textarea>
            </div>

            <div>
              <label
                htmlFor="achievements"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Logros (Uno por línea)
              </label>
              <textarea
                id="achievements"
                name="achievements"
                rows={4}
                placeholder="• Construcción del Teatro Nacional&#10;• Abolición del ejército..."
                className="w-full resize-none rounded-lg border border-slate-300 px-4 py-2 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-green-500"
              ></textarea>
              <p className="mt-1 text-xs text-slate-500">
                Escribe cada logro en una nueva línea.
              </p>
            </div>

            <div>
              <label htmlFor="image" className="mb-1 block text-sm font-medium text-slate-700">
                Imagen (Opcional)
              </label>
              <input
                id="image"
                type="file"
                name="image"
                accept="image/*"
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-sm file:mr-4 file:rounded-full file:border-0 file:bg-green-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-green-700 hover:file:bg-green-100"
              />
            </div>

            <button
              type="submit"
              disabled={eventSaving}
              className="w-full transform rounded-lg bg-green-600 py-2.5 font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:bg-green-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
            >
              {eventSaving ? 'Guardando...' : 'Guardar Evento'}
            </button>
          </form>
        </section>

        {/* Sección 2: Editar Provincias */}
        <section className="sticky top-8 h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-6 flex items-center gap-2 text-xl font-semibold text-slate-800">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-map"
            >
              <path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"></path>
              <path d="M15 5.764v15"></path>
              <path d="M9 3.236v15"></path>
            </svg>
            Editar Provincias
          </h2>

          <div className="mb-6">
            <label
              htmlFor="province-select"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Selecciona una Provincia para editar:
            </label>
            <select
              id="province-select"
              value={selectedProvinceId}
              onChange={(e) => loadProvince(e.target.value)}
              className="w-full cursor-pointer rounded-lg border border-slate-300 px-4 py-2 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
            >
              <option value="">-- Seleccionar --</option>
              {PROVINCES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {selectedProvince ? (
            <form onSubmit={handleProvinceSubmit} className="space-y-4">
              <div className="mb-4 rounded-lg border border-blue-100 bg-blue-50 p-4">
                <h3 className="font-bold text-blue-800">{selectedProvince.name}</h3>
                <p className="text-xs text-blue-600">Editando información</p>
              </div>

              <div>
                <label
                  htmlFor="limits_text"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Límites (Descripción)
                </label>
                <textarea
                  id="limits_text"
                  name="limits_text"
                  defaultValue={selectedProvince.limits_text}
                  rows={3}
                  className="w-full resize-none rounded-lg border border-slate-300 px-4 py-2 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
                ></textarea>
              </div>

              <div className="cantons-manager">
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Cantones de la Provincia
                </label>
                <div className="mb-2 flex gap-2">
                  <input
                    type="text"
                    value={newCanton}
                    onChange={(e) => setNewCanton(e.target.value)}
                    onKeyDown={handleCantonKeyDown}
                    placeholder="Nombre del cantón..."
                    className="flex-1 rounded-lg border border-slate-300 px-4 py-2 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={addCanton}
                    className="rounded-lg bg-slate-800 px-4 py-2 font-semibold text-white transition-colors hover:bg-slate-900"
                  >
                    Agregar
                  </button>
                </div>

                <ul className="max-h-64 space-y-2 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-2">
                  {cantonsArray.length === 0 ? (
                    <li className="p-2 text-center text-sm text-slate-400">
                      No hay cantones asignados. Agrega uno arriba.
                    </li>
                  ) : (
                    cantonsArray.map((c, idx) => (
                      <li
                        key={idx}
                        className="flex items-center justify-between rounded-md border border-slate-100 bg-white p-2 shadow-sm"
                      >
                        <span className="text-sm font-medium text-slate-700">{c}</span>
                        <button
                          type="button"
                          onClick={() => removeCanton(idx)}
                          className="px-2 py-1 text-xs font-semibold text-red-500 hover:text-red-700"
                        >
                          Eliminar
                        </button>
                      </li>
                    ))
                  )}
                </ul>
                <p className="mt-1 text-xs text-slate-500">
                  Escribe un cantón y presiona Agregar (o Enter).
                </p>
              </div>

              <button
                type="submit"
                disabled={provinceSaving}
                className="w-full transform rounded-lg bg-blue-600 py-2.5 font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
              >
                {provinceSaving ? 'Actualizando...' : 'Actualizar Provincia'}
              </button>
            </form>
          ) : (
            <div className="rounded-lg border-2 border-dashed border-slate-200 bg-slate-50 py-12 text-center text-slate-500">
              Selecciona una provincia arriba para editar su información.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

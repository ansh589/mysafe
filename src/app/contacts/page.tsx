"use client";

import { useEffect, useState } from "react";
import { Nav } from "@/components/Nav";
import { UserPlus, Phone, Mail, Star, Trash2 } from "lucide-react";

type Contact = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  isPrimary: boolean;
};

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  const fetchContacts = async () => {
    try {
      const res = await fetch("/api/contacts");
      if (res.ok) setContacts(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    try {
      const res = await fetch("/api/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), phone: phone.trim(), email: email.trim() || undefined }),
      });
      if (res.ok) {
        setName("");
        setPhone("");
        setEmail("");
        fetchContacts();
      }
    } catch {
      // ignore
    }
  };

  const setPrimary = async (id: string) => {
    try {
      await fetch(`/api/contacts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPrimary: true }),
      });
      fetchContacts();
    } catch {
      // ignore
    }
  };

  const deleteContact = async (id: string) => {
    if (!confirm("Remove this contact?")) return;
    try {
      await fetch(`/api/contacts/${id}`, { method: "DELETE" });
      fetchContacts();
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen pb-20">
      <header className="pt-safe pt-6 px-4 pb-4 border-b border-slate-800">
        <h1 className="text-xl font-semibold text-slate-100">Trusted contacts</h1>
        <p className="text-sm text-slate-400 mt-0.5">They receive your alerts in an emergency</p>
      </header>

      <main className="px-4 max-w-md mx-auto">
        <form onSubmit={handleSubmit} className="mt-6 p-4 rounded-2xl bg-slate-800/60 border border-slate-700/50 space-y-3">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-600 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-safe-teal/50"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-600 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-safe-teal/50"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Email (optional)</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@example.com"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-600 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-safe-teal/50"
            />
          </div>
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-safe-teal text-white font-medium hover:bg-safe-teal-light transition-colors"
          >
            <UserPlus className="w-5 h-5" /> Add contact
          </button>
        </form>

        <div className="mt-8">
          <h2 className="text-sm font-medium text-slate-400 mb-3">Your contacts</h2>
          {loading ? (
            <p className="text-slate-500 text-sm">Loading…</p>
          ) : contacts.length === 0 ? (
            <p className="text-slate-500 text-sm">No contacts yet. Add someone you trust.</p>
          ) : (
            <ul className="space-y-2">
              {contacts.map((c) => (
                <li
                  key={c.id}
                  className="flex items-center gap-3 p-4 rounded-xl bg-slate-800/60 border border-slate-700/50"
                >
                  <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-slate-300 font-medium">
                    {c.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-slate-200 truncate">{c.name}</span>
                      {c.isPrimary && <Star className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />}
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-slate-400">
                      <Phone className="w-3.5 h-3.5" /> {c.phone}
                    </div>
                    {c.email && (
                      <div className="flex items-center gap-1.5 text-sm text-slate-400">
                        <Mail className="w-3.5 h-3.5" /> {c.email}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    {!c.isPrimary && (
                      <button
                        type="button"
                        onClick={() => setPrimary(c.id)}
                        className="p-2 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-slate-700/50"
                        title="Set as primary"
                      >
                        <Star className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteContact(c.id)}
                      className="p-2 rounded-lg text-slate-400 hover:text-safe-coral hover:bg-slate-700/50"
                      title="Remove"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>

      <Nav />
    </div>
  );
}

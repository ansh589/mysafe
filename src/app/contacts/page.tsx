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
    <div className="min-h-screen pb-20 bg-security-bg">
      <header className="pt-safe pt-6 px-4 pb-4 border-b border-security-border">
        <h1 className="text-xl font-semibold text-white">Trusted contacts</h1>
        <p className="text-sm text-security-muted mt-0.5">They receive your alerts in an emergency</p>
      </header>

      <main className="px-4 max-w-md mx-auto">
        <form onSubmit={handleSubmit} className="mt-6 p-4 rounded-xl bg-security-card border border-security-border space-y-3">
          <div>
            <label className="block text-sm font-medium text-security-muted-light mb-1">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name"
              className="w-full px-4 py-2.5 rounded-lg bg-security-surface border border-security-border text-white placeholder-security-muted focus:outline-none focus:ring-2 focus:ring-security-accent/50"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-security-muted-light mb-1">Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full px-4 py-2.5 rounded-lg bg-security-surface border border-security-border text-white placeholder-security-muted focus:outline-none focus:ring-2 focus:ring-security-accent/50"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-security-muted-light mb-1">Email (optional)</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@example.com"
              className="w-full px-4 py-2.5 rounded-lg bg-security-surface border border-security-border text-white placeholder-security-muted focus:outline-none focus:ring-2 focus:ring-security-accent/50"
            />
          </div>
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-security-accent text-white font-medium hover:bg-security-accent-light transition-colors"
          >
            <UserPlus className="w-5 h-5" /> Add contact
          </button>
        </form>

        <div className="mt-8">
          <h2 className="text-sm font-medium text-security-muted mb-3">Your contacts</h2>
          {loading ? (
            <p className="text-security-muted text-sm">Loading…</p>
          ) : contacts.length === 0 ? (
            <p className="text-security-muted text-sm">No contacts yet. Add someone you trust.</p>
          ) : (
            <ul className="space-y-2">
              {contacts.map((c) => (
                <li
                  key={c.id}
                  className="flex items-center gap-3 p-4 rounded-xl bg-security-card border border-security-border"
                >
                  <div className="w-10 h-10 rounded-full bg-security-surface border border-security-border flex items-center justify-center text-security-muted-light font-medium">
                    {c.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-white truncate">{c.name}</span>
                      {c.isPrimary && <Star className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />}
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-security-muted">
                      <Phone className="w-3.5 h-3.5" /> {c.phone}
                    </div>
                    {c.email && (
                      <div className="flex items-center gap-1.5 text-sm text-security-muted">
                        <Mail className="w-3.5 h-3.5" /> {c.email}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    {!c.isPrimary && (
                      <button
                        type="button"
                        onClick={() => setPrimary(c.id)}
                        className="p-2 rounded-lg text-security-muted hover:text-amber-400 hover:bg-security-surface"
                        title="Set as primary"
                      >
                        <Star className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteContact(c.id)}
                      className="p-2 rounded-lg text-security-muted hover:text-security-panic hover:bg-security-surface"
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

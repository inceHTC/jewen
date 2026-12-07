"use client";

import { useState } from "react";

export function Newsletter() {
  const [done, setDone] = useState(false);

  return (
    <section aria-labelledby="bulten" className="bg-pearl">
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-8">
        <h2 id="bulten" className="font-display text-4xl font-light sm:text-5xl">
          Bültenimize abone olun
        </h2>
        <p className="mt-4 text-taupe-ink">Yeni koleksiyonlardan ve özel günlerden ilk siz haberdar olun.</p>
        {done ? (
          <p role="status" className="mt-10 font-display text-2xl">
            Teşekkürler, aboneliğiniz alındı.
          </p>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setDone(true);
            }}
            className="mx-auto mt-10 flex max-w-lg flex-col gap-6 sm:flex-row sm:items-end"
          >
            <label htmlFor="newsletter-email" className="sr-only">
              E-posta adresiniz
            </label>
            <input
              id="newsletter-email"
              type="email"
              required
              placeholder="E-posta adresiniz"
              autoComplete="email"
              className="field flex-1"
            />
            <button className="btn btn-primary">Abone olun</button>
          </form>
        )}
      </div>
    </section>
  );
}

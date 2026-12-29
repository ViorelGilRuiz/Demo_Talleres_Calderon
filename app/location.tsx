"use client";
import { useState, useRef } from "react";
import Image from "next/image";
import {
  Maximize2,
  X,
  Map,
  Camera,
  Navigation,
  Plus,
  Minus,
  Copy,
  Check,
} from "lucide-react";
import { contact } from "./data";

export function Location() {
  const [front, show] = useState(false),
    [level, zoom] = useState(1),
    [status, message] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const address = useRef<HTMLSpanElement>(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(contact.street + ", " + contact.town);
      message("Dirección copiada");
    } catch {
      const selection = window.getSelection();
      if (address.current && selection) {
        selection.removeAllRanges();
        selection.selectAllChildren(address.current);
      }
      message("Selecciona y copia la dirección");
    }
  }
  return (
    <section id="ubicacion" className="arrival" aria-label="Cómo llegar">
      <div
        className="arrivalTabs"
        role="group"
        aria-label="Vista de la ubicación"
      >
        <button aria-pressed={!front} onClick={() => show(false)}>
          <Map size={17} />
          Plano
        </button>
        <button aria-pressed={front} onClick={() => show(true)}>
          <Camera size={17} />
          Fachada
        </button>
      </div>
      <div className="arrivalView">
        <button
          className="expandView"
          aria-label={front ? "Ampliar fachada" : "Ampliar plano"}
          onClick={() => dialog.current?.showModal()}
        >
          <Maximize2 size={18} />
        </button>
        {front ? (
          <Image
            src="/fotos/fachada.webp"
            alt="Entrada de Talleres Calderón con el rótulo azul"
            fill
            unoptimized
          />
        ) : (
          <>
            <Image
              src="/images/epila.svg"
              alt="Polígono Valdemuel, avenida Opel España, junto a la A-1305"
              fill
              unoptimized
              style={{ transform: "scale(" + [1, 1.3, 1.7, 2.1][level] + ")" }}
            />
            <a
              className="arrivalPin"
              href={contact.route}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Nave 5 · Abrir ruta a Talleres Calderón"
            >
              Nave 5
            </a>
            <div className="arrivalZoom">
              <button
                disabled={level === 3}
                aria-label="Acercar plano"
                onClick={() => zoom(level + 1)}
              >
                <Plus size={19} />
              </button>
              <button
                disabled={level === 0}
                aria-label="Alejar plano"
                onClick={() => zoom(level - 1)}
              >
                <Minus size={19} />
              </button>
            </div>
            <a
              className="attribution"
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noopener noreferrer"
            >
              © OpenStreetMap contributors
            </a>
          </>
        )}
      </div>
      <dialog
        ref={dialog}
        className="locationDialog"
        aria-label={
          front
            ? "Fachada de Talleres Calderón"
            : "Ubicación de Talleres Calderón"
        }
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div className="dialogHead">
          <strong>{front ? "Fachada" : "Cómo llegar"}</strong>
          <button
            aria-label="Cerrar vista ampliada"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
        <div className="arrivalView expanded">
          <Image
            fill
            unoptimized
            src={front ? "/fotos/fachada.webp" : "/images/epila.svg"}
            alt={
              front
                ? "Fachada con el rótulo de Talleres Calderón"
                : "Plano del polígono Valdemuel"
            }
          />
          {!front && (
            <>
              <a
                className="arrivalPin dialogPin"
                href={contact.route}
                target="_blank"
                rel="noopener noreferrer"
              >
                Nave 5
              </a>
              <a
                className="attribution"
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="noopener noreferrer"
              >
                © OpenStreetMap contributors
              </a>
            </>
          )}
        </div>
        <div className="dialogAddress">
          {contact.street} · {contact.town}
        </div>
        <a
          className="arrivalRoute dialogRoute"
          href={contact.route}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Navigation size={19} />
          Cómo llegar con Google Maps
        </a>
      </dialog>
      <div className="arrivalInfo">
        <span ref={address}>
          {contact.street}
          <br />
          {contact.town}
        </span>
        <button
          aria-label="Copiar dirección"
          title="Copiar dirección"
          onClick={copy}
        >
          {status === "Dirección copiada" ? <Check /> : <Copy size={19} />}
        </button>
      </div>
      <div role="status">{status}</div>
      <a
        className="arrivalRoute"
        href={contact.route}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Navigation size={19} />
        Cómo llegar con Google Maps
      </a>
    </section>
  );
}

"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiCheckCircle, FiArrowLeft, FiShoppingBag } from "react-icons/fi";
import { useCart } from "./CartContext";

function formatoPrecio(valor) {
  return valor.toLocaleString("es-MX", {
    style: "currency",
    currency: "MXN",
  });
}

const metodosPago = [
  { valor: "Efectivo", texto: "Efectivo al recoger" },
  { valor: "Tarjeta", texto: "Tarjeta al recoger (crédito o débito)" },
  { valor: "Transferencia", texto: "Transferencia bancaria" },
];

export default function CheckoutForm() {
  const { items, total, totalArticulos, cargado, vaciar } = useCart();
  const [pedido, setPedido] = useState(null);

  function confirmarPedido(e) {
    e.preventDefault();
    const datos = new FormData(e.target);

    const nuevoPedido = {
      numero: `NOR-${Date.now().toString().slice(-6)}`,
      nombre: datos.get("nombre"),
      correo: datos.get("correo"),
      pago: datos.get("pago"),
      items,
      total,
    };

    try {
      localStorage.setItem("norita-ultimo-pedido", JSON.stringify(nuevoPedido));
    } catch {}

    setPedido(nuevoPedido);
    vaciar();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (!cargado) return <section className="checkout" />;

  if (pedido) {
    return (
      <section className="checkout">
        <div className="checkout-done">
          <FiCheckCircle className="checkout-done-icon" />
          <h1>¡Gracias por tu pedido, {pedido.nombre}!</h1>
          <p>
            Tu número de pedido es <strong>{pedido.numero}</strong>. Te
            enviaremos la confirmación a {pedido.correo}.
          </p>
          <p>
            Recógelo en tienda y paga con: <strong>{pedido.pago}</strong>.
          </p>

          <ul className="checkout-done-list">
            {pedido.items.map((item) => (
              <li key={item.id}>
                <span>
                  {item.cantidad} x {item.nombre}
                </span>
                <span>{formatoPrecio(item.precio * item.cantidad)}</span>
              </li>
            ))}
            <li className="checkout-done-total">
              <span>Total</span>
              <span>{formatoPrecio(pedido.total)}</span>
            </li>
          </ul>

          <small>
            Sitio de demostración: no se realizó ningún cobro ni pedido real.
          </small>

          <Link href="/tienda" className="primary-button">
            Seguir comprando
          </Link>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="checkout">
        <div className="checkout-done">
          <FiShoppingBag className="checkout-done-icon" />
          <h1>Tu carrito está vacío</h1>
          <p>Agrega productos desde la tienda para continuar con tu compra.</p>
          <Link href="/tienda" className="primary-button">
            Ir a la tienda
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="checkout">
      <Link href="/tienda" className="checkout-back">
        <FiArrowLeft /> Seguir comprando
      </Link>

      <h1 className="checkout-title">Finalizar compra</h1>

      <div className="checkout-grid">
        <form className="checkout-form" onSubmit={confirmarPedido}>
          <fieldset>
            <legend>1. Tus datos</legend>

            <div className="contact-field">
              <label htmlFor="co-nombre">Nombre completo</label>
              <input id="co-nombre" name="nombre" type="text" required />
            </div>

            <div className="contact-field">
              <label htmlFor="co-correo">Correo electrónico</label>
              <input id="co-correo" name="correo" type="email" required />
            </div>

            <div className="contact-field">
              <label htmlFor="co-whatsapp">WhatsApp</label>
              <input
                id="co-whatsapp"
                name="whatsapp"
                type="tel"
                pattern="[0-9+() -]{10,20}"
                required
              />
            </div>
          </fieldset>

          <fieldset>
            <legend>2. Entrega</legend>
            <p className="checkout-info">
              Recoger en tienda: Calle Ejemplo 123, Centro, Sayula, Jalisco. Sin
              costo.
            </p>
          </fieldset>

          <fieldset>
            <legend>3. Método de pago</legend>

            {metodosPago.map((metodo, i) => (
              <label className="checkout-radio" key={metodo.valor}>
                <input
                  type="radio"
                  name="pago"
                  value={metodo.valor}
                  defaultChecked={i === 0}
                  required
                />
                <span>{metodo.texto}</span>
              </label>
            ))}
          </fieldset>

          <div className="contact-field">
            <label htmlFor="co-notas">Notas del pedido (opcional)</label>
            <textarea id="co-notas" name="notas" rows="3" />
          </div>

          <label className="contact-consent">
            <input type="checkbox" required />
            <span>Acepto los términos y condiciones de compra.</span>
          </label>

          <button type="submit" className="contact-submit">
            Confirmar pedido · {formatoPrecio(total)}
          </button>
        </form>

        <aside className="checkout-summary">
          <h2>Resumen ({totalArticulos})</h2>

          {items.map((item) => (
            <div className="checkout-line" key={item.id}>
              <Image
                src={item.imagen}
                alt={item.nombre}
                width={56}
                height={56}
              />
              <div>
                <p className="cart-item-name">{item.nombre}</p>
                <small>Cantidad: {item.cantidad}</small>
              </div>
              <span className="cart-item-price">
                {formatoPrecio(item.precio * item.cantidad)}
              </span>
            </div>
          ))}

          <div className="cart-total checkout-total">
            <span>Total</span>
            <span>{formatoPrecio(total)}</span>
          </div>
        </aside>
      </div>
    </section>
  );
}

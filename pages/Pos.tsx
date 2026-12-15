import React from 'react';
import { ArrowLeft, ArrowUpRight, Check, MessageCircle } from 'lucide-react';
import { ir } from '../lib/router';
import { RESUME_DATA } from '../constants';

const MODULOS = [
  ['Caja y ventas', 'Pedidos en mesa, para llevar y a domicilio; pagos combinados, apertura y cierre de caja con arqueo.'],
  ['Cocina', 'Las comandas llegan a la pantalla de cocina al instante, con su estado de preparación.'],
  ['Facturación electrónica SRI', 'XML, firma electrónica, autorización del SRI, RIDE en PDF y envío por correo al cliente, en segundos.'],
  ['Inventario', 'Productos e insumos con control de existencias.'],
  ['Clientes', 'Búsqueda rápida por cédula o RUC para facturar sin demoras.'],
  ['Reportes', 'Ventas por día, producto y forma de pago.'],
  ['Respaldos', 'Copias de seguridad de la base de datos y credenciales sensibles cifradas.'],
  ['Actualizaciones automáticas', 'El sistema se actualiza solo con cada nueva versión publicada.'],
];

const VENTAJAS = [
  'Sin mensualidades por licencia: el sistema se instala en la computadora del negocio.',
  'Facturación electrónica incluida y autorizada por el SRI.',
  'Si el SRI no responde, la factura queda pendiente y se reintenta sin duplicarse.',
  'Configurado a la medida de tu menú, tus precios y tu forma de trabajar.',
];

const mensaje = encodeURIComponent('Hola Andrés, vi PizzaPOS en tu portafolio y quiero más información para mi negocio.');

const Pos: React.FC = () => (
  <main className="sercop">
    <div className="wrap">
      <a href="/#herramientas" className="caso__volver mono" onClick={(e) => ir('/#herramientas', e)}>
        <ArrowLeft size={14} /> Herramientas
      </a>
      <p className="eyebrow">Producto · Punto de venta para restaurantes</p>
      <h1 className="caso__titulo">PizzaPOS: vende, cobra y factura en un solo lugar</h1>
      <p className="caso__lede">
        Un sistema de punto de venta pensado para restaurantes y negocios de comida en Ecuador, con facturación
        electrónica del SRI integrada. Hoy funciona a diario en la Pizzería Los Leños, en Ibarra.
      </p>
      <div className="hero__actions">
        <a className="btn btn--claro" href={`${RESUME_DATA.contact.whatsapp}?text=${mensaje}`} target="_blank" rel="noreferrer">
          <MessageCircle size={15} /> Pedir una demostración
        </a>
        <a className="btn btn--borde" href={`mailto:${RESUME_DATA.contact.email}?subject=PizzaPOS`}>
          Escribir por correo <ArrowUpRight size={15} />
        </a>
      </div>
    </div>
    <div className="wrap caso__cuerpo">
      <ul className="ventajas">
        {VENTAJAS.map((v) => <li key={v}><Check size={16} />{v}</li>)}
      </ul>
      <div className="modulos">
        {MODULOS.map(([t, d]) => (
          <article key={t} className="modulo"><h3>{t}</h3><p>{d}</p></article>
        ))}
      </div>
      <section>
        <h2>En uso real</h2>
        <p>
          Pizzería Los Leños (Ibarra) usa PizzaPOS para su caja, su cocina y toda su facturación electrónica.
          Cada mejora sale de lo que el negocio necesita en el día a día.
        </p>
      </section>
      <section>
        <h2>Tecnología</h2>
        <p>Construido con Python (FastAPI) y SQLite, empaquetado como aplicación de escritorio para Windows, con integración directa a los servicios web del SRI.</p>
        <div className="tags">{['Python', 'FastAPI', 'SQLite', 'SRI', 'Windows'].map((t) => <span key={t} className="tag">{t}</span>)}</div>
      </section>
    </div>
  </main>
);

export default Pos;

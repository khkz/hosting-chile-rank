import React from 'react';
import { Helmet } from 'react-helmet-async';
import NotFound from '@/pages/NotFound';

/**
 * Página de no encontrado con `noindex`: se usa en rutas de proveedores
 * suspendidos (src/config/suspendedProviders) para que no se indexen.
 */
const NotFoundNoindex: React.FC = () => (
  <>
    <Helmet>
      <meta name="robots" content="noindex, nofollow" />
    </Helmet>
    <NotFound />
  </>
);

export default NotFoundNoindex;

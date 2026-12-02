// Website wholesale orders are shown as WHS-<id> everywhere (main site admin,
// emails, PDFs, CRM), so they never look like a retail or old-site order number.
export const wholesaleOrderNumber = (id: number | string) => `WHS-${id}`;

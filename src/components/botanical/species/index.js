import edibles from './edibles.jsx';
import flowers from './flowers.jsx';
import trees from './trees.jsx';
import specialty from './specialty.jsx';
// Las 23 variedades del vivero conservan los identificadores de colección;
// las 12 de especialidad se ganan con logros académicos.
export const SPECIES={...edibles,...flowers,...trees,...specialty};

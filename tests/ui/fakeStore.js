// Solo se incluye en la compilación de las pruebas del navegador.
export const db = {};
export const sample = {
  id: 'demo', name: 'Fuerza · Bloque de preparación para entrenamientos de primavera',
  exercises: []
};
export const collection = (_, ...parts) => parts.join('/');
export const doc = collection;
export const query = ref => ref;
export const orderBy = () => null;
export const getDocs = async () => ({ docs: [] });
export const getAuth = () => ({});
export function onSnapshot(ref, callback) {
  callback({
    exists: () => false,
    docs: ref === 'routines' ? [{ id: sample.id, data: () => sample }] : []
  });
  return () => {};
}
function noWrites() { throw Error('La prueba de interfaz no debe escribir datos'); }
export {
  noWrites as setDoc, noWrites as updateDoc, noWrites as addDoc,
  noWrites as deleteDoc, noWrites as runTransaction, noWrites as serverTimestamp,
  noWrites as signInWithEmailAndPassword, noWrites as sendPasswordResetEmail
};

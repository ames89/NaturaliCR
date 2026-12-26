// Guarda los eventos en Firestore, con copia en el navegador, cuando la persona entra con Google.
// Sin configuración o sin sesión, usa almacenLocal.
window.abreAlmacen=async()=>{
 if(!window.FIREBASE_CONFIG)return window.almacenLocal;
 const sdk='https://www.gstatic.com/firebasejs/13.5.1/firebase-';
 const[{initializeApp},A,F]=await Promise.all(['app','auth','firestore'].map(m=>import(sdk+m+'.js')));
 const app=initializeApp(window.FIREBASE_CONFIG),auth=A.getAuth(app);
 const db=F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})});
 await auth.authStateReady();
 const uid=auth.currentUser?.uid,b=document.getElementById('b-cuenta');
 b.textContent=uid?'Cerrar sesión':'Iniciar sesión';b.title=uid?'Sesión de '+auth.currentUser.email:'Inicia sesión con Google para guardar tus eventos en la nube';b.hidden=false;
 b.onclick=async()=>{try{if(uid)await A.signOut(auth);else await A.signInWithPopup(auth,new A.GoogleAuthProvider())}
  catch(e){if(!/popup-closed|cancelled-popup/.test(e.code)){console.error(e);window.avisa?.('No se pudo iniciar sesión: '+e.code)}}};
 A.onAuthStateChanged(auth,u=>{if(u?.uid!==uid)location.reload()});
 if(!uid)return window.almacenLocal;
 // Sin conexión, Firestore guarda en el navegador y sube después: no hay que esperar al servidor.
 const pronto=p=>Promise.race([p,new Promise(r=>setTimeout(r,1500))]);
 const nube={collection(nombre){const col=F.collection(db,'usuarios',uid,nombre);return{
  doc:id=>({set:d=>pronto(F.setDoc(F.doc(col,id),d)),delete:()=>pronto(F.deleteDoc(F.doc(col,id)))}),
  onSnapshot:(f,err)=>F.onSnapshot(col,f,err)}}};
 // Lo que se agregó antes de entrar pasa a la cuenta; cada copia local se borra cuando el servidor la confirma.
 const local=window.almacenLocal.collection('eventos'),fin=local.onSnapshot(s=>{for(const d of s.docs)F.setDoc(F.doc(db,'usuarios',uid,'eventos',d.id),d.data()).then(()=>local.doc(d.id).delete(),console.error)});fin();
 return nube};

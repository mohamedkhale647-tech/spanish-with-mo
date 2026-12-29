const user={uid:'preview-student',email:'preview@spanishwithmo.local',displayName:'Alumno de prueba',emailVerified:true,providerData:[],getIdToken:async()=>'preview-synthetic'};
export const initializeApp=()=>({}); export const getApps=()=>[{}]; export const getApp=()=>({});
export const getAuth=()=>({currentUser:null}); export const onAuthStateChanged=(a,cb)=>{setTimeout(()=>cb(null),0);return()=>{}};
export const signOut=async()=>{}; export const updateProfile=async()=>{}; export const sendPasswordResetEmail=async()=>{};
export const browserLocalPersistence={}; export const setPersistence=async()=>{};
export class GoogleAuthProvider{setCustomParameters(){}} export class RecaptchaVerifier{constructor(){} render(){return Promise.resolve(1)} clear(){}}
export const TotpMultiFactorGenerator={}; export const multiFactor=()=>({enrolledFactors:[]});
export const getRedirectResult=async()=>null; export const isSignInWithEmailLink=()=>false;
export const sendSignInLinkToEmail=async()=>{}; export const signInWithEmailLink=async()=>({user});
export const signInWithEmailAndPassword=async()=>({user}); export const signInWithPopup=async()=>({user});
export const signInWithRedirect=async()=>{}; export const signInWithPhoneNumber=async()=>({confirm:async()=>({user})});
export const confirmPasswordReset=async()=>{}; export const updatePassword=async()=>{};
export const getFirestore=()=>({}); export const collection=(db,name)=>({name}); export const query=c=>c; export const where=()=>({});
export const getDocs=async()=>({docs:[]}); export const doc=()=>({}); export const getDoc=async()=>({exists:()=>false,data:()=>({})});
export const setDoc=async()=>{}; export const addDoc=async()=>({id:'preview'}); export const updateDoc=async()=>{};
export const serverTimestamp=()=>new Date().toISOString();

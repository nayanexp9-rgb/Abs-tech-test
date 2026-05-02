import { getStore, setStore, subscribeToStore } from './store';
import { defaultCategoriesData, businessServices } from './data';

const SEED_KEY = 'cms_seeded_v2';
const API_BASE = '/api';

// Helper to interact with the backend
const apiFetch = async (path: string, options: any = {}) => {
  const token = localStorage.getItem('admin_token');
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
};

export const db = {
  collection: (name: string) => ({
    onSnapshot: (callback: (data: any[]) => void) => {
      // Initial fetch
      apiFetch(`/collection/${name}`).then(callback).catch(e => console.error(e));
      
      // Simulate snapshot with store subscription for local reactivity
      // In a real full-stack app, we might use WebSockets
      return subscribeToStore(name, () => {
         apiFetch(`/collection/${name}`).then(callback);
      });
    },
    get: async () => {
      return apiFetch(`/collection/${name}`);
    },
    add: async (data: any) => {
      const newItem = await apiFetch(`/collection/${name}`, {
        method: 'POST',
        body: JSON.stringify(data)
      });
      // Notify listeners
      setStore(name, Date.now()); 
      return newItem;
    },
    update: async (id: string, data: any) => {
      await apiFetch(`/collection/${name}/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
      });
      setStore(name, Date.now());
    },
    delete: async (id: string) => {
      await apiFetch(`/collection/${name}/${id}`, {
        method: 'DELETE'
      });
      setStore(name, Date.now());
    }
  }),
  doc: (collectionName: string, docId: string) => ({
    onSnapshot: (callback: (data: any) => void) => {
      apiFetch(`/doc/${collectionName}/${docId}`).then(callback).catch(e => console.error(e));
      const key = `${collectionName}_${docId}`;
      return subscribeToStore(key, () => {
         apiFetch(`/doc/${collectionName}/${docId}`).then(callback);
      });
    },
    get: async () => {
      return apiFetch(`/doc/${collectionName}/${docId}`);
    },
    set: async (data: any) => {
      const updated = await apiFetch(`/doc/${collectionName}/${docId}`, {
        method: 'POST',
        body: JSON.stringify(data)
      });
      setStore(`${collectionName}_${docId}`, Date.now());
      return updated;
    }
  })
};

// Seeding logic - moved to client for simplicity if backend is empty
const checkSeed = async () => {
  const categories = await db.collection('cms_categories').get();
  if (categories.length === 0) {
    console.log("Seeding initial data...");
    
    await db.doc('cms_general', 'hero').set({
      title: "Secure Your \\nInfrastructure.",
      subtitle: "High-standard tech maintenance, security systems, and infrastructure management across Bangladesh. Peace of mind, engineered.",
      bgImage: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=2000&q=80",
      btnText: "Contact Sales",
      btnLink: "/#services"
    });
    
    await db.doc('cms_general', 'navbar').set({
      siteName: "ABS Tech.",
      logoImage: ""
    });
    
    await db.doc('cms_general', 'contact').set({
      phone: "+880 1718604464",
      email: "absultrabd@gmail.com",
      address: "Corporate: Banasree, Dhaka 1219\nHubs: Dhaka, Khulna, Chattogram",
      footerText: "Technology Dependent Bangladesh is our vision. Excellence in maintenance and deployment."
    });

    for (const service of businessServices) {
       await db.collection('cms_services').add({ ...service, id: `service_${Math.random().toString(36).substr(2, 9)}` });
    }

    for (const cat of defaultCategoriesData) {
       const { items, ...catDetails } = cat;
       const savedCat = await db.collection('cms_categories').add({ ...catDetails });
       if (items) {
          for (const item of items) {
             await db.collection('cms_products').add({ ...item, categoryId: savedCat.id });
          }
       }
    }
  }
};

checkSeed();

export const storage = {
  uploadFile: (file: File): Promise<string> => {
    return new Promise(async (resolve, reject) => {
      let settings = await db.doc('cms_general', 'cloudinary').get();
      if (settings && settings.cloudName && settings.uploadPreset) {
         try {
           const formData = new FormData();
           formData.append("file", file);
           formData.append("upload_preset", settings.uploadPreset);

           const response = await fetch(`https://api.cloudinary.com/v1_1/${settings.cloudName}/image/upload`, {
             method: 'POST',
             body: formData
           });
           
           if (!response.ok) throw new Error("Cloudinary upload failed");
           
           const data = await response.json();
           const url = data.secure_url;

           await db.collection('media_files').add({ id: Date.now().toString(), url: url, name: file.name, date: new Date().toISOString() });
           resolve(url);
           return;
         } catch (e) {
           console.error("Cloudinary failed, falling back to local base64.", e);
         }
      }

      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        await db.collection('media_files').add({ id: Date.now().toString(), url: base64, name: file.name, date: new Date().toISOString() });
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  },
  getMedia: () => db.collection('media_files').get(),
  onMediaSnapshot: (cb: (data: any[]) => void) => {
    return db.collection('media_files').onSnapshot(cb);
  }
};

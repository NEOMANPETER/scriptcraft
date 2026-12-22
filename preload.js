'use strict';
const { contextBridge, ipcRenderer } = require('electron');

const pendingProjects = [];
let openProjectHandler = null;

ipcRenderer.on('scriptcraft:open-project', (_event, project) => {
  if (!project || typeof project.text !== 'string' || typeof project.name !== 'string') return;
  if (openProjectHandler) openProjectHandler(project);
  else pendingProjects.push(project);
});

contextBridge.exposeInMainWorld('scriptCraftDesktop', {
  takePendingProject() {
    return pendingProjects.shift() || null;
  },
  print() {
    return ipcRenderer.invoke('scriptcraft:print');
  },
  onOpenProject(callback) {
    if (typeof callback !== 'function') return () => {};
    openProjectHandler = callback;
    while (pendingProjects.length) {
      const project = pendingProjects.shift();
      Promise.resolve().then(() => openProjectHandler && openProjectHandler(project));
    }
    return () => {
      if (openProjectHandler === callback) openProjectHandler = null;
    };
  }
});

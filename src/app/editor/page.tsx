'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import toast, { Toaster } from 'react-hot-toast';
import {
  Play,
  RotateCcw,
  Copy,
  Check,
  Terminal,
  Code2,
  AlertCircle,
  Clock,
  CheckCircle2,
  XCircle,
  Activity,
  FileCode,
  FolderPlus,
  FilePlus,
  Trash2,
  Folder,
  FolderOpen,
  ChevronRight,
  ChevronDown,
  Globe,
  RefreshCw,
  Smartphone,
  Tablet,
  Monitor,
  X,
  FileText,
  Sliders,
  ExternalLink,
  Zap,
  PanelLeftClose,
  PanelLeftOpen,
  PanelLeft,
} from 'lucide-react';
import { loader } from '@monaco-editor/react';
import { EditorDiscountToast } from '@/components/common/EditorDiscountToast';

// Configure Monaco to load directly from local public/vs assets (zero CDN latency, instant load)
if (typeof window !== 'undefined') {
  loader.config({ paths: { vs: '/vs' } });
}

// Dynamically import Monaco Editor to avoid SSR window issues
const Editor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[#1e1e1e] text-neutral-400 space-y-3">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      <span className="text-xs font-mono">Loading VS Code Engine...</span>
    </div>
  ),
});

export interface VirtualFolder {
  id: string;
  name: string;
  isOpen: boolean;
}

export interface VirtualFile {
  id: string;
  name: string;
  content: string;
  language: string; // monaco language
  folderId?: string; // Optional folder ID for nested files
  isDeletable?: boolean;
}

interface ProjectPreset {
  id: string;
  name: string;
  badge: string;
  category: 'web' | 'compiled';
  defaultCompilerLang?: string;
  files: VirtualFile[];
}

const PROJECT_PRESETS: ProjectPreset[] = [
  {
    id: 'web',
    name: 'Web Dev (HTML / CSS / JS)',
    badge: 'Live Browser Preview',
    category: 'web',
    files: [
      {
        id: 'web-1',
        name: 'index.html',
        language: 'html',
        content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Sabbir Academy Live Preview</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <div class="card">
    <div class="badge">Sabbir Academy Live Studio</div>
    <h1>Master Full-Stack & Engineering</h1>
    <p>Edit HTML, CSS, and JS to see live changes instantly in the browser preview.</p>
    <button id="actionBtn">Click to Interact</button>
    <div id="counter">Clicks: 0</div>
  </div>
  <script src="script.js"></script>
</body>
</html>`,
      },
      {
        id: 'web-2',
        name: 'style.css',
        language: 'css',
        content: `body {
  margin: 0;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: radial-gradient(circle at top right, #1f1d1d, #0d0e12);
  color: #f3f4f6;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 32px;
  border-radius: 20px;
  max-width: 420px;
  text-align: center;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(12px);
}

.badge {
  display: inline-block;
  background: rgba(249, 115, 22, 0.15);
  color: #f97316;
  border: 1px solid rgba(249, 115, 22, 0.3);
  font-size: 11px;
  font-weight: 700;
  padding: 4px 12px;
  border-radius: 9999px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 16px;
}

h1 {
  font-size: 24px;
  margin: 0 0 12px;
  background: linear-gradient(135deg, #ffffff, #f97316);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

p {
  font-size: 13px;
  color: #9ca3af;
  line-height: 1.6;
  margin-bottom: 24px;
}

button {
  background: linear-gradient(135deg, #f97316, #ea580c);
  color: white;
  border: none;
  padding: 12px 24px;
  font-size: 14px;
  font-weight: 600;
  border-radius: 12px;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  box-shadow: 0 8px 20px rgba(249, 115, 22, 0.3);
}

button:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 25px rgba(249, 115, 22, 0.45);
}

#counter {
  margin-top: 16px;
  font-family: monospace;
  font-size: 13px;
  color: #f97316;
}`,
      },
      {
        id: 'web-3',
        name: 'script.js',
        language: 'javascript',
        content: `// Live Script for Sabbir Academy
let count = 0;
const btn = document.getElementById('actionBtn');
const counter = document.getElementById('counter');

btn.addEventListener('click', () => {
  count++;
  counter.textContent = \`Interactive Clicks: \${count}\`;
  btn.style.transform = 'scale(0.95)';
  setTimeout(() => (btn.style.transform = ''), 100);
});
`,
      },
    ],
  },
  {
    id: 'cpp',
    name: 'C++ (G++ 13.2)',
    badge: 'Competitive / DSA',
    category: 'compiled',
    defaultCompilerLang: 'cpp',
    files: [
      {
        id: 'cpp-1',
        name: 'main.cpp',
        language: 'cpp',
        content: `#include <iostream>
#include <vector>
#include <algorithm>

using namespace std;

// Sabbir Academy - Data Structures & Algorithms
int main() {
    cout << "Welcome to Sabbir Academy C++ Studio!" << endl;
    cout << "Ready for competitive programming & interview prep." << endl;

    vector<int> numbers = {64, 34, 25, 12, 22, 11, 90};
    sort(numbers.begin(), numbers.end());

    cout << "Sorted Numbers: ";
    for (int n : numbers) {
        cout << n << " ";
    }
    cout << endl;

    // Tip: To read from the 'Input (stdin)' tab:
    // string name;
    // if (cin >> name) cout << "Input Received: " << name << endl;

    return 0;
}
`,
      },
      {
        id: 'cpp-2',
        name: 'helper.h',
        language: 'cpp',
        content: `// Header utility functions
#ifndef HELPER_H
#define HELPER_H

inline int add(int a, int b) {
    return a + b;
}

#endif
`,
      },
    ],
  },
  {
    id: 'python',
    name: 'Python (Python 3.10)',
    badge: 'AI & Backend',
    category: 'compiled',
    defaultCompilerLang: 'python',
    files: [
      {
        id: 'py-1',
        name: 'main.py',
        language: 'python',
        content: `# Python 3 - Sabbir Academy
def solve():
    print("Welcome to Sabbir Academy Python Environment!")
    courses = ["Full-Stack", "DSA in Python", "System Architecture", "Soft Skills"]
    for i, c in enumerate(courses, 1):
        print(f"[{i}] {c}")

    # Demonstration of list comprehension
    squares = [x**2 for x in range(1, 6)]
    print("Squares 1-5:", squares)

    # Tip: To read from the 'Input (stdin)' tab:
    # name = input()
    # print(f"Input Received: {name}")

if __name__ == "__main__":
    solve()
`,
      },
    ],
  },
  {
    id: 'c',
    name: 'C (GCC 13.2)',
    badge: 'System / Fast',
    category: 'compiled',
    defaultCompilerLang: 'c',
    files: [
      {
        id: 'c-1',
        name: 'main.c',
        language: 'c',
        content: `#include <stdio.h>

int main() {
    printf("Hello from C in Sabbir Academy!\\n");
    printf("Mastering Low-Level Memory Management & Operating Systems.\\n");

    int a = 20, b = 30;
    printf("Sum: %d + %d = %d\\n", a, b, a + b);

    // Tip: To read from the 'Input (stdin)' tab:
    // char name[100];
    // if (scanf("%99s", name) == 1) printf("Input Received: %s\\n", name);

    return 0;
}
`,
      },
    ],
  },
  {
    id: 'rust',
    name: 'Rust (Rust 1.98)',
    badge: 'Safe & Concurrent',
    category: 'compiled',
    defaultCompilerLang: 'rust',
    files: [
      {
        id: 'rs-1',
        name: 'main.rs',
        language: 'rust',
        content: `// Rust - Sabbir Academy
fn main() {
    println!("Hello from Rust at Sabbir Academy!");
    let paradigm = "Memory Safety without Garbage Collection";
    println!("Core Concept: {}", paradigm);

    let sum: i32 = (1..=10).sum();
    println!("Sum 1 to 10: {}", sum);
}
`,
      },
    ],
  },
  {
    id: 'go',
    name: 'Go (Go 1.27)',
    badge: 'Cloud & Microservices',
    category: 'compiled',
    defaultCompilerLang: 'go',
    files: [
      {
        id: 'go-1',
        name: 'main.go',
        language: 'go',
        content: `package main

import (
    "fmt"
    "time"
)

func main() {
    fmt.Println("Hello from Go at Sabbir Academy!")
    fmt.Println("Server initialized at:", time.Now().Format(time.RFC822))
}
`,
      },
    ],
  },
  {
    id: 'javascript',
    name: 'JavaScript (Node.js)',
    badge: 'Ultra-Fast V8 (1ms)',
    category: 'compiled',
    defaultCompilerLang: 'javascript',
    files: [
      {
        id: 'js-1',
        name: 'solution.js',
        language: 'javascript',
        content: `// JavaScript (Node.js) - Sabbir Academy
console.log("Hello from JavaScript in Sabbir Academy!");

const courses = [
  { name: "Full-Stack Development", tier: "Production Grade" },
  { name: "Data Structures & Algorithms", tier: "Interview Ready" },
  { name: "System Design", tier: "High Scale" }
];

console.log("Active Curriculum:");
courses.forEach((c, idx) => {
  console.log(\`[\${idx + 1}] \${c.name} -> \${c.tier}\`);
});

// Tip: To read from the 'Input (stdin)' tab in JavaScript:
// const name = readline() || prompt() || "Developer";
// console.log(\`Hello, \${name}!\`);
`,
      },
    ],
  },
];

function getLanguageFromFileName(filename: string): string {
  if (filename.endsWith('.html') || filename.endsWith('.htm')) return 'html';
  if (filename.endsWith('.css')) return 'css';
  if (filename.endsWith('.js') || filename.endsWith('.jsx')) return 'javascript';
  if (filename.endsWith('.ts') || filename.endsWith('.tsx')) return 'typescript';
  if (filename.endsWith('.py')) return 'python';
  if (filename.endsWith('.cpp') || filename.endsWith('.cc') || filename.endsWith('.h')) return 'cpp';
  if (filename.endsWith('.c')) return 'c';
  if (filename.endsWith('.rs')) return 'rust';
  if (filename.endsWith('.go')) return 'go';
  if (filename.endsWith('.json')) return 'json';
  return 'plaintext';
}

function getFileIcon(filename: string) {
  if (filename.endsWith('.html')) return <span className="text-orange-500 font-bold text-[10px]">HTML</span>;
  if (filename.endsWith('.css')) return <span className="text-blue-400 font-bold text-[10px]">CSS</span>;
  if (filename.endsWith('.js')) return <span className="text-yellow-400 font-bold text-[10px]">JS</span>;
  if (filename.endsWith('.ts')) return <span className="text-blue-500 font-bold text-[10px]">TS</span>;
  if (filename.endsWith('.py')) return <span className="text-emerald-400 font-bold text-[10px]">PY</span>;
  if (filename.endsWith('.cpp') || filename.endsWith('.h')) return <span className="text-blue-300 font-bold text-[10px]">C++</span>;
  if (filename.endsWith('.c')) return <span className="text-cyan-400 font-bold text-[10px]">C</span>;
  if (filename.endsWith('.rs')) return <span className="text-amber-500 font-bold text-[10px]">RS</span>;
  if (filename.endsWith('.go')) return <span className="text-cyan-300 font-bold text-[10px]">GO</span>;
  return <FileText className="w-3.5 h-3.5 text-neutral-400" />;
}

const STORAGE_KEY = 'sabbir_editor_workspace_v1';

// Synchronously restore initial workspace from localStorage to prevent 1-frame HTML flicker/buffering on reload
function getInitialWorkspace() {
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const preset =
          PROJECT_PRESETS.find((p) => p.id === parsed.presetId) || PROJECT_PRESETS[0];
        const files: VirtualFile[] =
          Array.isArray(parsed.files) && parsed.files.length > 0
            ? parsed.files
            : preset.files;
        const folders: VirtualFolder[] = Array.isArray(parsed.folders)
          ? parsed.folders
          : [];
        const activeFileId =
          parsed.activeFileId && files.some((f) => f.id === parsed.activeFileId)
            ? parsed.activeFileId
            : files[0]?.id || preset.files[0].id;
        const stdin = typeof parsed.stdin === 'string' ? parsed.stdin : '';
        const activeTab: 'preview' | 'output' | 'stdin' =
          parsed.activeTab || (preset.category === 'web' ? 'preview' : 'output');

        return { preset, files, folders, activeFileId, stdin, activeTab };
      }
    } catch (err) {
      console.error('Failed to parse saved workspace:', err);
    }
  }

  return {
    preset: PROJECT_PRESETS[0],
    files: PROJECT_PRESETS[0].files,
    folders: [] as VirtualFolder[],
    activeFileId: PROJECT_PRESETS[0].files[0].id,
    stdin: '',
    activeTab: 'preview' as 'preview' | 'output' | 'stdin',
  };
}

export default function CodeEditorPage() {
  const initial = useMemo(() => getInitialWorkspace(), []);

  const [selectedPreset, setSelectedPreset] = useState<ProjectPreset>(initial.preset);
  const [files, setFiles] = useState<VirtualFile[]>(initial.files);
  const [folders, setFolders] = useState<VirtualFolder[]>(initial.folders);
  const [activeFileId, setActiveFileId] = useState<string>(initial.activeFileId);
  const [activeTab, setActiveTab] = useState<'preview' | 'output' | 'stdin'>(initial.activeTab);
  const [stdin, setStdin] = useState<string>(initial.stdin);
  const [isLoadedFromStorage, setIsLoadedFromStorage] = useState(true);

  // File & Folder explorer controls
  const [isExplorerOpen, setIsExplorerOpen] = useState(true);
  const [isCreatingFile, setIsCreatingFile] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [creatingFileInFolderId, setCreatingFileInFolderId] = useState<string | null>(null);

  // Folder management state
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  // Mobile View Switcher: 'code' | 'preview'
  const [mobileTab, setMobileTab] = useState<'code' | 'preview'>('code');

  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [previewKey, setPreviewKey] = useState(0);

  // Compiler state
  const [output, setOutput] = useState('');
  const [errorOutput, setErrorOutput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [executionTime, setExecutionTime] = useState<number | null>(null);
  const [exitCode, setExitCode] = useState<number | null>(null);
  const [fontSize, setFontSize] = useState(14);
  const [copied, setCopied] = useState(false);
  const [outputCopied, setOutputCopied] = useState(false);
  const [runningElapsed, setRunningElapsed] = useState(0);

  // Auto-close explorer drawer on mobile on initial load
  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setIsExplorerOpen(false);
    }
  }, []);

  // Save workspace state to localStorage whenever files/folders/preset change
  useEffect(() => {
    if (!isLoadedFromStorage) return;
    try {
      const stateToSave = {
        presetId: selectedPreset.id,
        files,
        folders,
        activeFileId,
        stdin,
        activeTab,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
    } catch (err) {
      console.error('Failed to save workspace to localStorage:', err);
    }
  }, [files, folders, selectedPreset, activeFileId, stdin, activeTab, isLoadedFromStorage]);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const newFileInputRef = useRef<HTMLInputElement>(null);
  const newFolderInputRef = useRef<HTMLInputElement>(null);

  const activeFile = useMemo(() => {
    return files.find((f) => f.id === activeFileId) || files[0];
  }, [files, activeFileId]);

  // Handle Preset Change
  const handlePresetChange = (preset: ProjectPreset) => {
    setSelectedPreset(preset);
    setFiles(preset.files);
    setFolders([]);
    setActiveFileId(preset.files[0].id);
    setOutput('');
    setErrorOutput('');
    setExitCode(null);
    setExecutionTime(null);
    if (preset.category === 'web') {
      setActiveTab('preview');
    } else {
      setActiveTab('output');
    }
    // On mobile, reset to code view when switching presets
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileTab('code');
    }
  };

  const handleSelectFile = (fileId: string) => {
    setActiveFileId(fileId);
    // On mobile, close drawer and switch to code view automatically
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setIsExplorerOpen(false);
      setMobileTab('code');
    }
  };

  // Stopwatch timer while compiling
  useEffect(() => {
    if (isRunning) {
      setRunningElapsed(0);
      const start = Date.now();
      timerRef.current = setInterval(() => {
        setRunningElapsed((Date.now() - start) / 1000);
      }, 50);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning]);

  // Auto focus input when creating file or folder
  useEffect(() => {
    if (isCreatingFile) {
      setTimeout(() => newFileInputRef.current?.focus(), 100);
    }
  }, [isCreatingFile]);

  useEffect(() => {
    if (isCreatingFolder) {
      setTimeout(() => newFolderInputRef.current?.focus(), 100);
    }
  }, [isCreatingFolder]);

  const updateCurrentFileContent = (newContent: string) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === activeFileId ? { ...f, content: newContent } : f)),
    );
  };

  // Create a new folder
  const handleCreateFolder = () => {
    const trimmed = newFolderName.trim().replace(/[\\/]/g, '');
    if (!trimmed) {
      setIsCreatingFolder(false);
      return;
    }

    if (folders.some((f) => f.name.toLowerCase() === trimmed.toLowerCase())) {
      toast.error('A folder with this name already exists.', {
        style: { background: '#1e1e1e', color: '#fff', border: '1px solid #3c3c3c' },
      });
      return;
    }

    const newFolder: VirtualFolder = {
      id: 'folder-' + Date.now(),
      name: trimmed,
      isOpen: true,
    };

    setFolders((prev) => [...prev, newFolder]);
    setNewFolderName('');
    setIsCreatingFolder(false);
    toast.success(`Folder "${trimmed}" created`, {
      style: { background: '#1e1e1e', color: '#fff', border: '1px solid #3c3c3c' },
      duration: 2000,
    });
  };

  const toggleFolder = (folderId: string) => {
    setFolders((prev) =>
      prev.map((f) => (f.id === folderId ? { ...f, isOpen: !f.isOpen } : f)),
    );
  };

  // Perform actual folder deletion
  const performDeleteFolder = (folderId: string) => {
    const folder = folders.find((f) => f.id === folderId);
    setFolders((prev) => prev.filter((f) => f.id !== folderId));
    const remainingFiles = files.filter((f) => f.folderId !== folderId);
    if (remainingFiles.length === 0) {
      const fallbackFile: VirtualFile = {
        id: 'file-' + Date.now(),
        name: 'index.js',
        content: '// Welcome\n',
        language: 'javascript',
        isDeletable: true,
      };
      setFiles([fallbackFile]);
      setActiveFileId(fallbackFile.id);
    } else {
      setFiles(remainingFiles);
      if (!remainingFiles.some((f) => f.id === activeFileId)) {
        setActiveFileId(remainingFiles[0].id);
      }
    }
    toast.success(`Folder "${folder?.name || ''}" deleted.`, {
      style: { background: '#1e1e1e', color: '#fff', border: '1px solid #3c3c3c' },
      duration: 2000,
    });
  };

  // Delete folder confirmation with styled react-hot-toast modal
  const handleDeleteFolder = (e: React.MouseEvent, folderId: string) => {
    e.stopPropagation();
    const folder = folders.find((f) => f.id === folderId);
    const filesInFolder = files.filter((f) => f.folderId === folderId);

    if (filesInFolder.length === 0) {
      performDeleteFolder(folderId);
      return;
    }

    toast(
      (t) => (
        <div className="flex flex-col space-y-2.5 text-xs font-sans max-w-sm">
          <div className="flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-white">Delete folder &quot;{folder?.name}&quot;?</p>
              <p className="text-neutral-400 text-[11px] mt-0.5 leading-normal">
                This will delete the folder and all {filesInFolder.length} file(s) inside it.
              </p>
            </div>
          </div>
          <div className="flex items-center justify-end space-x-2 pt-1 border-t border-neutral-800">
            <button
              onClick={() => toast.dismiss(t.id)}
              className="px-2.5 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-[11px] transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                toast.dismiss(t.id);
                performDeleteFolder(folderId);
              }}
              className="px-3 py-1 rounded bg-red-600 hover:bg-red-500 text-white font-semibold text-[11px] transition-colors shadow-sm"
            >
              Delete
            </button>
          </div>
        </div>
      ),
      {
        duration: 8000,
        style: {
          background: '#181818',
          color: '#fff',
          border: '1px solid #3c3c3c',
          borderRadius: '12px',
          boxShadow: '0 20px 40px rgba(0,0,0,0.6)',
        },
      },
    );
  };

  // Create a file (supports targetFolderId or path with slash)
  const handleCreateFile = () => {
    let trimmed = newFileName.trim();
    if (!trimmed) {
      setIsCreatingFile(false);
      setCreatingFileInFolderId(null);
      return;
    }

    let targetFolderId = creatingFileInFolderId;

    // Support "folder/filename.ext" path in new file input
    if (trimmed.includes('/')) {
      const parts = trimmed.split('/').filter(Boolean);
      if (parts.length > 1) {
        const folderName = parts[0];
        trimmed = parts.slice(1).join('/');

        let existingFolder = folders.find(
          (f) => f.name.toLowerCase() === folderName.toLowerCase(),
        );
        if (!existingFolder) {
          existingFolder = {
            id: 'folder-' + Date.now(),
            name: folderName,
            isOpen: true,
          };
          setFolders((prev) => [...prev, existingFolder!]);
        }
        targetFolderId = existingFolder.id;
      }
    }

    if (
      files.some(
        (f) =>
          f.folderId === (targetFolderId || undefined) &&
          f.name.toLowerCase() === trimmed.toLowerCase(),
      )
    ) {
      toast.error('A file with this name already exists in this location.', {
        style: { background: '#1e1e1e', color: '#fff', border: '1px solid #3c3c3c' },
      });
      return;
    }

    const newLang = getLanguageFromFileName(trimmed);
    const newFile: VirtualFile = {
      id: 'file-' + Date.now(),
      name: trimmed,
      language: newLang,
      content: '',
      folderId: targetFolderId || undefined,
      isDeletable: true,
    };

    setFiles((prev) => [...prev, newFile]);
    setActiveFileId(newFile.id);
    setNewFileName('');
    setIsCreatingFile(false);
    setCreatingFileInFolderId(null);
    toast.success(`Created ${trimmed}`, {
      style: { background: '#1e1e1e', color: '#fff', border: '1px solid #3c3c3c' },
      duration: 2000,
    });
  };

  const handleDeleteFile = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (files.length <= 1) {
      toast.error('You must have at least one file in the project.', {
        style: { background: '#1e1e1e', color: '#fff', border: '1px solid #3c3c3c' },
      });
      return;
    }
    const targetFile = files.find((f) => f.id === id);
    const remaining = files.filter((f) => f.id !== id);
    setFiles(remaining);
    if (activeFileId === id) {
      setActiveFileId(remaining[0].id);
    }
    toast.success(`Deleted ${targetFile?.name || 'file'}`, {
      style: { background: '#1e1e1e', color: '#fff', border: '1px solid #3c3c3c' },
      duration: 2000,
    });
  };

  // Perform actual project reset
  const performResetProject = () => {
    setFiles(selectedPreset.files);
    setFolders([]);
    setActiveFileId(selectedPreset.files[0].id);
    setOutput('');
    setErrorOutput('');
    setExitCode(null);
    setExecutionTime(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    toast.success('Project reset to original files.', {
      style: { background: '#1e1e1e', color: '#fff', border: '1px solid #3c3c3c' },
      duration: 2000,
    });
  };

  // Reset project confirmation with styled react-hot-toast modal
  const handleResetProject = () => {
    toast(
      (t) => (
        <div className="flex flex-col space-y-2.5 text-xs font-sans max-w-sm">
          <div className="flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-white">Reset this project?</p>
              <p className="text-neutral-400 text-[11px] mt-0.5 leading-normal">
                All custom files and folders will be reset to the original preset.
              </p>
            </div>
          </div>
          <div className="flex items-center justify-end space-x-2 pt-1 border-t border-neutral-800">
            <button
              onClick={() => toast.dismiss(t.id)}
              className="px-2.5 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-[11px] transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                toast.dismiss(t.id);
                performResetProject();
              }}
              className="px-3 py-1 rounded bg-orange-600 hover:bg-orange-500 text-white font-semibold text-[11px] transition-colors shadow-sm"
            >
              Reset
            </button>
          </div>
        </div>
      ),
      {
        duration: 8000,
        style: {
          background: '#181818',
          color: '#fff',
          border: '1px solid #3c3c3c',
          borderRadius: '12px',
          boxShadow: '0 20px 40px rgba(0,0,0,0.6)',
        },
      },
    );
  };

  const handleCopyCode = async () => {
    if (!activeFile) return;
    await navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    toast.success(`Copied ${activeFile.name} code`, {
      style: { background: '#1e1e1e', color: '#fff', border: '1px solid #3c3c3c' },
      duration: 2000,
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyOutput = async () => {
    const textToCopy = output || errorOutput;
    if (!textToCopy) return;
    await navigator.clipboard.writeText(textToCopy);
    setOutputCopied(true);
    toast.success('Output copied to clipboard', {
      style: { background: '#1e1e1e', color: '#fff', border: '1px solid #3c3c3c' },
      duration: 2000,
    });
    setTimeout(() => setOutputCopied(false), 2000);
  };

  // Load sample code for reading stdin according to current language
  const handleLoadInputExample = () => {
    const lang = activeFile.language;
    if (!stdin) {
      setStdin('Sabbir');
    }
    let exampleCode = '';
    if (lang === 'javascript') {
      exampleCode = `// JavaScript (Node.js) - Standard Input Example\n// You can use readline(), prompt(), input(), or stdin\nconst name = readline() || "World";\nconsole.log("Hello, " + name + "!");\nconsole.log("Input received successfully: " + name);\n`;
    } else if (lang === 'python') {
      exampleCode = `# Python 3 - Standard Input Example\nname = input()\nprint(f"Hello, {name}!")\nprint(f"Input received successfully: {name}")\n`;
    } else if (lang === 'cpp') {
      exampleCode = `#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    string name;\n    if (cin >> name) {\n        cout << "Hello, " << name << "!" << endl;\n        cout << "Input received successfully: " << name << endl;\n    } else {\n        cout << "No input provided in stdin tab." << endl;\n    }\n    return 0;\n}\n`;
    } else if (lang === 'c') {
      exampleCode = `#include <stdio.h>\n\nint main() {\n    char name[100];\n    if (scanf("%99s", name) == 1) {\n        printf("Hello, %s!\\n", name);\n        printf("Input received successfully: %s\\n", name);\n    } else {\n        printf("No input provided in stdin tab.\\n");\n    }\n    return 0;\n}\n`;
    } else if (lang === 'go') {
      exampleCode = `package main\n\nimport "fmt"\n\nfunc main() {\n    var name string\n    fmt.Scan(&name)\n    fmt.Printf("Hello, %s!\\n", name)\n    fmt.Printf("Input received successfully: %s\\n", name)\n}\n`;
    } else if (lang === 'rust') {
      exampleCode = `use std::io::{self, Read};\n\nfn main() {\n    let mut input = String::new();\n    io::stdin().read_to_string(&mut input).unwrap();\n    let name = input.trim();\n    println!("Hello, {}!", name);\n    println!("Input received successfully: {}", name);\n}\n`;
    } else {
      exampleCode = `// Custom Input Example\nconsole.log("Received: " + stdin);\n`;
    }

    updateCurrentFileContent(exampleCode);
  };

  // Compile / Run Code Function
  const runCode = async () => {
    if (isRunning) return;

    // On mobile / tablet (<lg), auto switch to preview / console tab so user sees output
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileTab('preview');
    }

    // If it's a web project with HTML/CSS, switch to browser preview and trigger live reload
    if (selectedPreset.category === 'web' || activeFile.name.endsWith('.html')) {
      setActiveTab('preview');
      setPreviewKey((prev) => prev + 1);
      return;
    }

    setIsRunning(true);
    setActiveTab('output');
    setOutput('');
    setErrorOutput('');
    setExitCode(null);
    setExecutionTime(null);

    const startTime = Date.now();
    const langToExecute = selectedPreset.defaultCompilerLang || activeFile.language;

    try {
      let res = await fetch('/api/compiler/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: langToExecute,
          code: activeFile.content,
          stdin,
        }),
      });

      const result = await res.json().catch(() => null);

      if (!res.ok && !result) {
        throw new Error(`Compiler service returned status ${res.status}`);
      }

      if (result) {
        setOutput(result.output || (result.success ? '(Finished with no stdout output)' : ''));
        setErrorOutput(result.error || '');
        setExitCode(result.exitCode ?? (result.success ? 0 : 1));
        setExecutionTime(result.executionTimeMs ?? (Date.now() - startTime));
      }
    } catch (err: any) {
      setErrorOutput(err?.message || 'Failed to connect to compiler service.');
      setExitCode(1);
      setExecutionTime(Date.now() - startTime);
    } finally {
      setIsRunning(false);
    }
  };

  // Build Bundled HTML for the Live Browser Preview (aggregates all CSS and JS across all folders)
  const bundledHtml = useMemo(() => {
    const htmlFile = files.find((f) => f.name.endsWith('.html'))?.content || '<h1>No HTML File</h1>';
    const allCss = files
      .filter((f) => f.name.endsWith('.css'))
      .map((f) => `/* ${f.name} */\n${f.content}`)
      .join('\n\n');
    const allJs = files
      .filter((f) => f.name.endsWith('.js') && !f.name.endsWith('.json'))
      .map((f) => `// ${f.name}\n${f.content}`)
      .join('\n\n');

    // Clean body and strip external script/link tags so the browser preview doesn't trigger 404 network requests
    let bodyContent = htmlFile.replace(/<!DOCTYPE html>|<html[\s\S]*?<body[^>]*>|<\/body>[\s\S]*?<\/html>/gi, '');
    bodyContent = bodyContent.replace(/<script\b[^>]*src=["'][^"']*["'][^>]*>[\s\S]*?<\/script>/gi, '');
    bodyContent = bodyContent.replace(/<link\b[^>]*rel=["']stylesheet["'][^>]*\/?>/gi, '');

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <style>${allCss}</style>
        </head>
        <body>
          ${bodyContent}
          <script>
            try {
              ${allJs}
            } catch (err) {
              console.error(err);
            }
          </script>
        </body>
      </html>
    `;
  }, [files]);

  // Keyboard shortcuts: Ctrl/Cmd+Enter to Run, Ctrl/Cmd+B to Toggle Sidebar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        runCode();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setIsExplorerOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeFile, files, selectedPreset, stdin, isRunning]);

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-[#181818] text-neutral-100 overflow-hidden font-sans select-none relative">
      {/* 15s Periodic Minimal Course Discount Toast */}
      <EditorDiscountToast />

      {/* React Hot Toast Notifications & Modals */}
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: '#181818',
            color: '#fff',
            border: '1px solid #3c3c3c',
            fontSize: '12px',
          },
          success: {
            iconTheme: {
              primary: '#f97316',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />

      {/* Top VS Code Control Bar */}
      <div className="h-12 border-b border-[#2b2b2b] bg-[#1f1f1f] px-2 sm:px-3 flex items-center justify-between gap-1.5 sm:gap-2 flex-shrink-0 z-10 select-none">
        {/* Left: Files Toggle & Project Template Selector */}
        <div className="flex items-center space-x-1.5 sm:space-x-2 min-w-0">
          <button
            onClick={() => setIsExplorerOpen((prev) => !prev)}
            title={isExplorerOpen ? 'Hide Files' : 'Show Files'}
            className={`p-1.5 rounded-lg border transition-all text-xs flex items-center space-x-1 flex-shrink-0 ${
              isExplorerOpen
                ? 'bg-neutral-800 text-primary border-primary/40'
                : 'text-neutral-400 hover:text-white border-[#3c3c3c] bg-[#252526]'
            }`}
          >
            <FolderOpen className="w-4 h-4 text-primary" />
            <span className="hidden sm:inline font-mono text-[11px] font-semibold">Files</span>
          </button>

          {/* Project Preset Selector */}
          <div className="flex items-center bg-[#252526] border border-[#3c3c3c] rounded-lg px-1.5 sm:px-2 py-1 text-xs truncate max-w-[120px] sm:max-w-none">
            <select
              value={selectedPreset.id}
              onChange={(e) => {
                const found = PROJECT_PRESETS.find((p) => p.id === e.target.value);
                if (found) handlePresetChange(found);
              }}
              className="bg-transparent text-xs font-semibold text-white focus:outline-none cursor-pointer pr-1 truncate"
              aria-label="Select Project Template"
            >
              {PROJECT_PRESETS.map((p) => (
                <option key={p.id} value={p.id} className="bg-neutral-900 text-white">
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <span className="hidden xl:inline-flex items-center space-x-1 text-[10px] font-medium text-primary px-2 py-0.5 rounded-full bg-primary/10 border border-primary/20">
            <Zap className="w-2.5 h-2.5" />
            <span>{selectedPreset.badge}</span>
          </span>
        </div>

        {/* Center: Mobile View Switcher (Segmented Control for Code vs Preview/Console) */}
        <div className="flex lg:hidden items-center bg-[#252526] p-0.5 rounded-lg border border-[#3c3c3c] flex-shrink-0">
          <button
            onClick={() => setMobileTab('code')}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md flex items-center space-x-1 transition-all ${
              mobileTab === 'code'
                ? 'bg-primary text-white shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Code</span>
          </button>
          <button
            onClick={() => setMobileTab('preview')}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md flex items-center space-x-1 transition-all relative ${
              mobileTab === 'preview'
                ? 'bg-primary text-white shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            {selectedPreset.category === 'web' ? (
              <Globe className="w-3.5 h-3.5" />
            ) : (
              <Terminal className="w-3.5 h-3.5" />
            )}
            <span>{selectedPreset.category === 'web' ? 'Preview' : 'Console'}</span>
            {exitCode !== null && (
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  exitCode === 0 ? 'bg-green-400' : 'bg-red-400'
                }`}
              />
            )}
          </button>
        </div>

        {/* Right Actions: Font Size, Reset, Copy, and Run Code */}
        <div className="flex items-center space-x-1.5 sm:space-x-2 flex-shrink-0">
          {/* Font Size Selector */}
          <div className="hidden lg:flex items-center space-x-1 text-[11px] text-neutral-400 bg-[#252526] px-2 py-1 rounded border border-[#3c3c3c]">
            <span>Font:</span>
            <select
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="bg-transparent text-white font-mono focus:outline-none cursor-pointer"
            >
              <option value={12} className="bg-neutral-900">12px</option>
              <option value={14} className="bg-neutral-900">14px</option>
              <option value={16} className="bg-neutral-900">16px</option>
              <option value={18} className="bg-neutral-900">18px</option>
            </select>
          </div>

          {/* Reset Project */}
          <button
            onClick={handleResetProject}
            title="Reset files to original preset"
            className="p-1.5 rounded-lg bg-[#252526] hover:bg-neutral-700 text-neutral-300 hover:text-white transition-all text-xs hidden sm:flex items-center space-x-1 border border-[#3c3c3c]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Reset</span>
          </button>

          {/* Copy Active File */}
          <button
            onClick={handleCopyCode}
            title="Copy current file code"
            className="p-1.5 rounded-lg bg-[#252526] hover:bg-neutral-700 text-neutral-300 hover:text-white transition-all text-xs hidden sm:flex items-center space-x-1 border border-[#3c3c3c]"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="hidden md:inline">{copied ? 'Copied' : 'Copy'}</span>
          </button>

          {/* RUN CODE BUTTON */}
          <button
            onClick={runCode}
            disabled={isRunning}
            className={`px-2.5 sm:px-3.5 py-1.5 rounded-xl text-white font-semibold text-xs flex items-center space-x-1 sm:space-x-1.5 shadow-md transition-all active:scale-95 disabled:cursor-not-allowed ${
              isRunning
                ? 'bg-neutral-800 border border-primary/50 text-primary shadow-primary/20 animate-pulse'
                : 'bg-gradient-to-r from-primary to-orange-500 hover:from-primary/90 hover:to-orange-400 shadow-orange-500/25 hover:shadow-orange-500/40'
            }`}
          >
            {isRunning ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                <span className="font-mono text-[11px]">Running...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-white" />
                <span className="hidden sm:inline">
                  {selectedPreset.category === 'web' ? 'Run / Preview' : 'Run Code'}
                </span>
                <span className="sm:hidden font-bold">Run</span>
                <span className="hidden md:inline text-[9px] bg-black/20 px-1 py-0.2 rounded font-mono">
                  ⌘+↵
                </span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Workspace Body */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* VS Code Left Activity Bar (Desktop only) */}
        <div className="hidden lg:flex w-11 bg-[#1e1e1e] border-r border-[#2b2b2b] flex-col items-center py-2 space-y-2 flex-shrink-0 select-none z-10">
          <button
            onClick={() => setIsExplorerOpen((prev) => !prev)}
            title={isExplorerOpen ? 'Hide File Explorer (Ctrl+B)' : 'Show File Explorer (Ctrl+B)'}
            className={`w-8 h-8 flex items-center justify-center rounded-lg transition-all relative group ${
              isExplorerOpen
                ? 'text-white bg-neutral-800'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
            }`}
          >
            {isExplorerOpen && (
              <div className="absolute -left-1.5 top-1.5 bottom-1.5 w-1 bg-primary rounded-r" />
            )}
            <FolderOpen className={`w-4 h-4 ${isExplorerOpen ? 'text-primary' : 'text-neutral-400 group-hover:text-white'}`} />
          </button>
        </div>

        {/* 1. VS CODE FILE EXPLORER SIDEBAR (Slide-over Drawer on Mobile, Inline on Desktop) */}
        {isExplorerOpen && (
          <>
            {/* Mobile Backdrop */}
            <div
              onClick={() => setIsExplorerOpen(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden animate-in fade-in duration-200"
            />
            {/* Drawer for Mobile, Inline for Desktop */}
            <div className="fixed inset-y-0 left-0 z-50 w-72 bg-[#181818] border-r border-[#2b2b2b] flex flex-col lg:relative lg:inset-auto lg:z-auto lg:w-56 sm:w-60 lg:flex-shrink-0 shadow-2xl lg:shadow-none animate-in slide-in-from-left duration-200">
              {/* Explorer Title Bar */}
              <div className="h-10 px-3 border-b border-[#2b2b2b] flex items-center justify-between text-neutral-400 font-mono text-[11px] uppercase tracking-wider font-semibold bg-[#1f1f1f] lg:bg-transparent">
                <span className="flex items-center space-x-1.5">
                  <FolderOpen className="w-3.5 h-3.5 text-primary" />
                  <span>Files & Explorer</span>
                </span>
                <div className="flex items-center space-x-0.5">
                  {/* New File button */}
                  <button
                    onClick={() => {
                      setCreatingFileInFolderId(null);
                      setIsCreatingFolder(false);
                      setIsCreatingFile(true);
                    }}
                    title="New File (Root)"
                    className="p-1.5 rounded hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors"
                  >
                    <FilePlus className="w-4 h-4" />
                  </button>
                  {/* New Folder button */}
                  <button
                    onClick={() => {
                      setIsCreatingFile(false);
                      setCreatingFileInFolderId(null);
                      setIsCreatingFolder(true);
                    }}
                    title="New Folder"
                    className="p-1.5 rounded hover:bg-neutral-800 text-neutral-400 hover:text-amber-400 transition-colors"
                  >
                    <FolderPlus className="w-4 h-4" />
                  </button>
                  {/* Close Explorer button */}
                  <button
                    onClick={() => setIsExplorerOpen(false)}
                    title="Close Explorer"
                    className="p-1.5 rounded hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* File & Folder List */}
              <div className="flex-1 overflow-y-auto py-2">
                <div className="px-3 py-1 text-[10px] text-neutral-500 font-mono uppercase tracking-wider flex items-center justify-between">
                  <span>{selectedPreset.name.split(' ')[0]} Project</span>
                  <span className="text-[9px] text-neutral-600 font-normal">
                    {folders.length} {folders.length === 1 ? 'folder' : 'folders'}, {files.length} {files.length === 1 ? 'file' : 'files'}
                  </span>
                </div>

                {/* Inline Input for New Folder Creation */}
                {isCreatingFolder && (
                  <div className="px-3 py-1.5 flex items-center space-x-1.5 bg-[#252526] border-y border-amber-400/30">
                    <FolderPlus className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                    <input
                      ref={newFolderInputRef}
                      type="text"
                      value={newFolderName}
                      onChange={(e) => setNewFolderName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleCreateFolder();
                        if (e.key === 'Escape') setIsCreatingFolder(false);
                      }}
                      onBlur={handleCreateFolder}
                      placeholder="Folder name (e.g. components)..."
                      className="w-full bg-neutral-900 border border-amber-400/50 text-white text-xs font-mono px-2 py-0.5 rounded focus:outline-none"
                    />
                  </div>
                )}

                {/* Inline Input for Root File Creation */}
                {isCreatingFile && !creatingFileInFolderId && (
                  <div className="px-3 py-1.5 flex items-center space-x-1.5 bg-[#252526] border-y border-primary/30">
                    <FilePlus className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                    <input
                      ref={newFileInputRef}
                      type="text"
                      value={newFileName}
                      onChange={(e) => setNewFileName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleCreateFile();
                        if (e.key === 'Escape') {
                          setIsCreatingFile(false);
                          setCreatingFileInFolderId(null);
                        }
                      }}
                      onBlur={handleCreateFile}
                      placeholder="File name (e.g. app.js or src/app.js)..."
                      className="w-full bg-neutral-900 border border-primary/50 text-white text-xs font-mono px-2 py-0.5 rounded focus:outline-none"
                    />
                  </div>
                )}

                {/* FOLDERS SECTION */}
                {folders.map((folder) => {
                  const folderFiles = files.filter((f) => f.folderId === folder.id);
                  return (
                    <div key={folder.id} className="select-none mb-0.5">
                      {/* Folder Header Row */}
                      <div
                        onClick={() => toggleFolder(folder.id)}
                        className="group px-3 py-1.5 flex items-center justify-between text-xs cursor-pointer font-mono text-neutral-300 hover:bg-[#2a2d2e] transition-colors"
                      >
                        <div className="flex items-center space-x-1.5 truncate">
                          {folder.isOpen ? (
                            <ChevronDown className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0" />
                          ) : (
                            <ChevronRight className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0" />
                          )}
                          {folder.isOpen ? (
                            <FolderOpen className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                          ) : (
                            <Folder className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                          )}
                          <span className="font-semibold text-neutral-200 truncate">{folder.name}</span>
                          <span className="text-[10px] text-neutral-500 font-normal">({folderFiles.length})</span>
                        </div>

                        {/* Folder Action Buttons */}
                        <div className="flex items-center space-x-0.5 opacity-80 lg:opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!folder.isOpen) toggleFolder(folder.id);
                              setCreatingFileInFolderId(folder.id);
                              setIsCreatingFolder(false);
                              setIsCreatingFile(true);
                            }}
                            title={`New file in ${folder.name}`}
                            className="p-1 rounded hover:bg-neutral-700 text-neutral-400 hover:text-white"
                          >
                            <FilePlus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={(e) => handleDeleteFolder(e, folder.id)}
                            title={`Delete folder "${folder.name}"`}
                            className="p-1 rounded hover:bg-neutral-700 text-neutral-400 hover:text-red-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Files inside this folder */}
                      {folder.isOpen && (
                        <div className="pl-5 border-l border-neutral-800/60 ml-4 space-y-0.5 my-0.5">
                          {folderFiles.length === 0 && !isCreatingFile && (
                            <div className="px-2 py-1 text-[11px] text-neutral-600 font-mono italic">
                              Folder is empty
                            </div>
                          )}

                          {folderFiles.map((file) => {
                            const isActive = file.id === activeFileId;
                            return (
                              <div
                                key={file.id}
                                onClick={() => handleSelectFile(file.id)}
                                className={`group px-2.5 py-1.5 flex items-center justify-between text-xs cursor-pointer font-mono transition-colors rounded-l ${
                                  isActive
                                    ? 'bg-[#37373d] text-white border-l-2 border-primary font-semibold'
                                    : 'text-neutral-400 hover:bg-[#2a2d2e] hover:text-neutral-200'
                                }`}
                              >
                                <div className="flex items-center space-x-2 truncate">
                                  {getFileIcon(file.name)}
                                  <span className="truncate">{file.name}</span>
                                </div>

                                {file.isDeletable && (
                                  <button
                                    onClick={(e) => handleDeleteFile(e, file.id)}
                                    title="Delete file"
                                    className="opacity-70 lg:opacity-0 group-hover:opacity-100 hover:text-red-400 p-1 transition-opacity"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            );
                          })}

                          {/* Inline Input for New File inside this folder */}
                          {isCreatingFile && creatingFileInFolderId === folder.id && (
                            <div className="px-2.5 py-1 flex items-center space-x-1.5 bg-[#252526] rounded-l border-l-2 border-primary">
                              <FilePlus className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                              <input
                                ref={newFileInputRef}
                                type="text"
                                value={newFileName}
                                onChange={(e) => setNewFileName(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleCreateFile();
                                  if (e.key === 'Escape') {
                                    setIsCreatingFile(false);
                                    setCreatingFileInFolderId(null);
                                  }
                                }}
                                onBlur={handleCreateFile}
                                placeholder="e.g. Card.jsx"
                                className="w-full bg-neutral-900 border border-primary/50 text-white text-xs font-mono px-2 py-0.5 rounded focus:outline-none"
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* ROOT LEVEL FILES */}
                {files
                  .filter((f) => !f.folderId)
                  .map((file) => {
                    const isActive = file.id === activeFileId;
                    return (
                      <div
                        key={file.id}
                        onClick={() => handleSelectFile(file.id)}
                        className={`group px-3 py-1.5 flex items-center justify-between text-xs cursor-pointer font-mono transition-colors ${
                          isActive
                            ? 'bg-[#37373d] text-white border-l-2 border-primary font-semibold'
                            : 'text-neutral-400 hover:bg-[#2a2d2e] hover:text-neutral-200'
                        }`}
                      >
                        <div className="flex items-center space-x-2 truncate">
                          {getFileIcon(file.name)}
                          <span className="truncate">{file.name}</span>
                        </div>

                        {file.isDeletable && (
                          <button
                            onClick={(e) => handleDeleteFile(e, file.id)}
                            title="Delete file"
                            className="opacity-70 lg:opacity-0 group-hover:opacity-100 hover:text-red-400 p-1 transition-opacity"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          </>
        )}

        {/* 2. CENTER: MONACO CODE EDITOR WITH TABS */}
        <div
          className={`flex-1 flex-col min-w-0 border-r border-[#2b2b2b] bg-[#1e1e1e] ${
            mobileTab === 'code' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {/* Top File Tabs */}
          <div className="h-9 bg-[#252526] border-b border-[#1e1e1e] flex items-center overflow-x-auto scrollbar-none">
            {!isExplorerOpen && (
              <button
                onClick={() => setIsExplorerOpen(true)}
                title="Open File Explorer (Ctrl+B)"
                className="h-full px-2.5 flex items-center justify-center text-neutral-400 hover:text-primary hover:bg-[#1e1e1e] border-r border-[#1e1e1e] transition-colors flex-shrink-0 group"
              >
                <PanelLeftOpen className="w-3.5 h-3.5 text-primary group-hover:scale-110 transition-transform" />
              </button>
            )}
            {files.map((file) => {
              const isActive = file.id === activeFileId;
              const folder = folders.find((f) => f.id === file.folderId);
              return (
                <div
                  key={file.id}
                  onClick={() => setActiveFileId(file.id)}
                  title={folder ? `${folder.name}/${file.name}` : file.name}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-mono cursor-pointer border-r border-[#1e1e1e] transition-colors flex-shrink-0 ${
                    isActive
                      ? 'bg-[#1e1e1e] text-white border-t-2 border-t-primary font-semibold'
                      : 'text-neutral-400 bg-[#2d2d2d] hover:bg-[#1e1e1e]/60 hover:text-neutral-200'
                  }`}
                >
                  {getFileIcon(file.name)}
                  {folder && (
                    <span className="text-[10px] text-neutral-400 font-normal">
                      {folder.name}/
                    </span>
                  )}
                  <span>{file.name}</span>
                  {file.isDeletable && (
                    <button
                      onClick={(e) => handleDeleteFile(e, file.id)}
                      className="hover:text-red-400 p-0.5 rounded ml-1"
                      title="Close file"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Monaco Editor Container */}
          <div className="flex-1 relative">
            <Editor
              height="100%"
              language={activeFile.language}
              value={activeFile.content}
              onChange={(val) => updateCurrentFileContent(val || '')}
              theme="vs-dark"
              options={{
                fontSize,
                fontFamily: "'Fira Code', 'JetBrains Mono', Menlo, Monaco, Consolas, monospace",
                fontLigatures: true,
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                automaticLayout: true,
                tabSize: 2,
                wordWrap: 'on',
                lineNumbers: 'on',
                renderWhitespace: 'selection',
                cursorBlinking: 'smooth',
                cursorSmoothCaretAnimation: 'on',
                smoothScrolling: true,
                padding: { top: 10, bottom: 10 },
              }}
            />
          </div>
        </div>

        {/* 3. RIGHT PANE: LIVE BROWSER PREVIEW & TERMINAL CONSOLE */}
        <div
          className={`w-full lg:w-[480px] xl:w-[540px] flex-col bg-[#141414] flex-shrink-0 ${
            mobileTab === 'preview' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {/* Mobile Back to Code Bar */}
          <div className="lg:hidden px-3 py-2 bg-[#1a1a1a] border-b border-[#2b2b2b] flex items-center justify-between">
            <button
              onClick={() => setMobileTab('code')}
              className="text-xs font-semibold text-primary flex items-center space-x-1.5 bg-primary/10 border border-primary/25 px-2.5 py-1 rounded-lg hover:bg-primary/20 transition-all"
            >
              <ChevronRight className="w-3.5 h-3.5 rotate-180" />
              <span>← Back to Code</span>
            </button>
            <span className="text-[11px] text-neutral-400 font-mono">
              File: <strong className="text-white">{activeFile.name}</strong>
            </span>
          </div>
          {/* Tab Navigation: Preview vs Output vs stdin */}
          <div className="h-9 border-b border-[#2b2b2b] bg-[#1a1a1a] px-2 flex items-center justify-between">
            <div className="flex items-center space-x-1">
              {/* Live Web Preview Tab */}
              <button
                onClick={() => setActiveTab('preview')}
                className={`px-2.5 py-1 text-xs font-semibold rounded flex items-center space-x-1.5 transition-colors ${
                  activeTab === 'preview'
                    ? 'bg-[#252526] text-white border border-[#3c3c3c] shadow-sm'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Globe className="w-3.5 h-3.5 text-primary" />
                <span>Live Browser</span>
              </button>

              {/* Output Console Tab */}
              <button
                onClick={() => setActiveTab('output')}
                className={`px-2.5 py-1 text-xs font-semibold rounded flex items-center space-x-1.5 transition-colors ${
                  activeTab === 'output'
                    ? 'bg-[#252526] text-white border border-[#3c3c3c] shadow-sm'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Terminal className="w-3.5 h-3.5 text-primary" />
                <span>Console</span>
              </button>

              {/* Stdin Tab */}
              <button
                onClick={() => setActiveTab('stdin')}
                className={`px-2.5 py-1 text-xs font-semibold rounded flex items-center space-x-1.5 transition-colors ${
                  activeTab === 'stdin'
                    ? 'bg-[#252526] text-white border border-[#3c3c3c] shadow-sm'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <span>Input (stdin)</span>
                {stdin.trim() && <span className="w-1.5 h-1.5 rounded-full bg-primary" />}
              </button>
            </div>

            {/* Tab Actions */}
            <div className="flex items-center space-x-1.5 text-xs">
              {activeTab === 'preview' ? (
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => setPreviewDevice('desktop')}
                    title="Desktop View"
                    className={`p-1 rounded ${previewDevice === 'desktop' ? 'text-primary bg-neutral-800' : 'text-neutral-500'}`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setPreviewDevice('tablet')}
                    title="Tablet View (768px)"
                    className={`p-1 rounded ${previewDevice === 'tablet' ? 'text-primary bg-neutral-800' : 'text-neutral-500'}`}
                  >
                    <Tablet className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setPreviewDevice('mobile')}
                    title="Mobile View (375px)"
                    className={`p-1 rounded ${previewDevice === 'mobile' ? 'text-primary bg-neutral-800' : 'text-neutral-500'}`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setPreviewKey((prev) => prev + 1)}
                    title="Refresh Preview"
                    className="p-1 rounded text-neutral-400 hover:text-white transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                (output || errorOutput) && (
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={handleCopyOutput}
                      title="Copy console output"
                      className="p-1 rounded text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
                    >
                      {outputCopied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                    </button>
                    <button
                      onClick={() => {
                        setOutput('');
                        setErrorOutput('');
                      }}
                      title="Clear console"
                      className="p-1 rounded text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                )
              )}
            </div>
          </div>

          {/* Right Pane Body */}
          <div className="flex-1 bg-[#0c0d0e] overflow-hidden flex flex-col">
            {/* TAB 1: LIVE SIMULATED BROWSER PREVIEW */}
            {activeTab === 'preview' && (
              <div className="h-full flex flex-col bg-[#111] overflow-hidden">
                {/* Browser Top URL Bar */}
                <div className="h-8 bg-[#1e1e1e] border-b border-[#2b2b2b] px-3 flex items-center space-x-2 flex-shrink-0">
                  <div className="flex items-center space-x-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
                  </div>
                  <div className="flex-1 bg-[#121212] rounded-md px-2.5 py-0.5 text-[10px] font-mono text-neutral-400 flex items-center space-x-1.5 border border-[#2b2b2b]">
                    <span className="text-green-400">🔒</span>
                    <span className="text-neutral-300">https://preview.sabbir-academy.local/</span>
                  </div>
                </div>

                {/* Simulated Device Frame */}
                <div className="flex-1 overflow-auto flex items-center justify-center p-2 bg-[#09090b]">
                  <div
                    className={`h-full transition-all duration-300 bg-white rounded-lg overflow-hidden shadow-2xl border border-neutral-800 ${
                      previewDevice === 'mobile'
                        ? 'w-[375px]'
                        : previewDevice === 'tablet'
                        ? 'w-[768px]'
                        : 'w-full'
                    }`}
                  >
                    <iframe
                      key={previewKey}
                      srcDoc={bundledHtml}
                      title="Sabbir Academy Live Preview"
                      sandbox="allow-scripts allow-modals"
                      className="w-full h-full border-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: OUTPUT CONSOLE */}
            {activeTab === 'output' && (
              <div className="h-full p-3 overflow-auto font-mono text-xs leading-relaxed select-text">
                {isRunning && (
                  <div className="h-full flex flex-col items-center justify-center space-y-4 py-8 animate-in fade-in duration-200">
                    <div className="relative w-16 h-16 flex items-center justify-center">
                      <div className="absolute inset-0 rounded-full border-2 border-primary/20 animate-ping" />
                      <div className="absolute inset-1 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                      <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center text-primary shadow-lg shadow-primary/20">
                        <Activity className="w-4 h-4 animate-pulse text-primary" />
                      </div>
                    </div>

                    <div className="w-full max-w-xs space-y-2 text-center">
                      <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400 px-1">
                        <span className="text-primary font-semibold flex items-center space-x-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
                          <span>Sandboxed Execution</span>
                        </span>
                        <span>{runningElapsed.toFixed(2)}s</span>
                      </div>

                      <div className="h-1.5 w-full bg-neutral-800 rounded-full overflow-hidden relative">
                        <div className="h-full bg-gradient-to-r from-orange-600 via-amber-400 to-primary w-2/3 rounded-full animate-progress-shimmer" />
                      </div>

                      <p className="text-[11px] text-neutral-400 font-mono tracking-tight pt-1">
                        {runningElapsed < 0.6
                          ? 'Optimizing execution environment...'
                          : runningElapsed < 1.4
                          ? `Compiling ${activeFile.name}...`
                          : 'Executing binary and capturing streams...'}
                      </p>
                    </div>
                  </div>
                )}

                {!isRunning && output && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[11px] text-neutral-400 bg-neutral-900/80 p-2 rounded-lg border border-neutral-800">
                      <div className="flex items-center space-x-1.5 text-green-400 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Execution Complete (Exit Code 0)</span>
                      </div>
                      <span className="font-mono text-neutral-400">Time: {executionTime}ms</span>
                    </div>

                    <pre className="text-neutral-100 whitespace-pre-wrap break-words leading-relaxed p-2 bg-neutral-950/60 rounded-lg border border-neutral-800/60">
                      {output}
                    </pre>
                  </div>
                )}

                {!isRunning && errorOutput && (
                  <div className="space-y-3">
                    <div className="flex items-center space-x-1.5 text-xs font-bold text-red-400 bg-red-950/40 p-2.5 rounded-lg border border-red-800/40">
                      <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                      <span>Compilation / Runtime Error (Exit Code: {exitCode ?? 1})</span>
                    </div>
                    <pre className="p-3 bg-red-950/30 border border-red-900/40 rounded-xl text-red-300 whitespace-pre-wrap break-words leading-relaxed">
                      {errorOutput}
                    </pre>
                  </div>
                )}

                {!isRunning && !output && !errorOutput && (
                  <div className="h-full flex flex-col items-center justify-center text-neutral-500 space-y-3 select-none">
                    <div className="w-12 h-12 rounded-2xl bg-neutral-800/50 border border-neutral-700/50 flex items-center justify-center text-primary/70">
                      <Terminal className="w-6 h-6" />
                    </div>
                    <div className="text-center space-y-1">
                      <p className="text-xs text-neutral-300 font-semibold">Ready to Run</p>
                      <p className="text-[11px] text-neutral-500">
                        Click <kbd className="px-1.5 py-0.5 bg-neutral-800 rounded border border-neutral-700 text-neutral-300">Run Code</kbd> or press <kbd className="px-1.5 py-0.5 bg-neutral-800 rounded border border-neutral-700 text-neutral-300">⌘+↵</kbd>
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: CUSTOM STDIN */}
            {activeTab === 'stdin' && (
              <div className="h-full p-3 flex flex-col space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap pb-1 border-b border-neutral-800/60">
                  <div className="text-[11px] text-neutral-400 leading-tight">
                    {activeFile.language === 'javascript' && (
                      <span>In JS, use <code className="text-primary font-mono font-bold">readline()</code>, <code className="text-primary font-mono font-bold">prompt()</code>, or <code className="text-primary font-mono font-bold">input()</code></span>
                    )}
                    {activeFile.language === 'python' && (
                      <span>In Python, use <code className="text-primary font-mono font-bold">input()</code></span>
                    )}
                    {activeFile.language === 'cpp' && (
                      <span>In C++, use <code className="text-primary font-mono font-bold">cin &gt;&gt;</code> or <code className="text-primary font-mono font-bold">getline()</code></span>
                    )}
                    {activeFile.language === 'c' && (
                      <span>In C, use <code className="text-primary font-mono font-bold">scanf()</code> or <code className="text-primary font-mono font-bold">fgets()</code></span>
                    )}
                    {activeFile.language === 'go' && (
                      <span>In Go, use <code className="text-primary font-mono font-bold">fmt.Scan(&amp;var)</code></span>
                    )}
                    {activeFile.language === 'rust' && (
                      <span>In Rust, use <code className="text-primary font-mono font-bold">io::stdin().read_line()</code></span>
                    )}
                  </div>
                  <button
                    onClick={handleLoadInputExample}
                    type="button"
                    className="text-[10px] text-primary hover:text-orange-400 bg-primary/10 hover:bg-primary/20 px-2 py-0.5 rounded border border-primary/30 transition-all font-medium flex items-center space-x-1 flex-shrink-0 cursor-pointer"
                    title="Insert sample code demonstrating reading standard input"
                  >
                    <span>Insert Example Code</span>
                  </button>
                </div>
                <textarea
                  value={stdin}
                  onChange={(e) => setStdin(e.target.value)}
                  placeholder={`Enter standard input here...\nExample:\nSabbir\n42`}
                  className="flex-1 w-full bg-neutral-900 border border-neutral-800 rounded-xl p-3 text-xs text-neutral-200 font-mono focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent resize-none placeholder:text-neutral-600 leading-relaxed"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

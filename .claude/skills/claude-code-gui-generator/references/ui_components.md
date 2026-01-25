# UI Component Recommendations

This document provides UI component recommendations for Claude Code GUI applications.

## Component Libraries

### Recommended: shadcn/ui

**Why shadcn/ui?**
- ✅ Copy-paste components (full control)
- ✅ Built on Radix UI (accessibility)
- ✅ Tailwind CSS based (customizable)
- ✅ TypeScript support
- ✅ No runtime dependencies

**Installation**:
```bash
npx shadcn-ui@latest init
npx shadcn-ui@latest add button card input select textarea switch
```

### Alternative Options

- **Chakra UI**: Full-featured, larger bundle
- **Mantine**: Component-rich, React-focused
- **MUI**: Material Design, enterprise-ready
- **Headless UI**: Unstyled, full control

## Core Components

### 1. Button Component

**Usage**: Primary actions, secondary actions, icon buttons

```tsx
import { Button } from "@/components/ui/button";

function PromptActions() {
  return (
    <div className="flex gap-2">
      <Button onClick={handleCopy}>
        Copy Command
      </Button>
      <Button variant="secondary" onClick={handleSave}>
        Save Configuration
      </Button>
      <Button variant="outline" onClick={handleReset}>
        Reset
      </Button>
      <Button variant="ghost" onClick={handleCancel}>
        Cancel
      </Button>
    </div>
  );
}
```

**Variants**:
- `default`: Primary action (filled)
- `secondary`: Secondary action (gray)
- `outline`: Bordered button
- `ghost`: No background (hover only)
- `link`: Link-style button
- `destructive`: Dangerous action (red)

### 2. Card Component

**Usage**: Grouping related content, sections, panels

```tsx
import { Card } from "@/components/ui/card";

function ConfigSection() {
  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">Configuration</h3>
      <ConfigForm />
    </Card>
  );
}
```

**Composition**:
```tsx
<Card>
  <CardHeader>
    <CardTitle>Configuration</CardTitle>
    <CardDescription>Adjust settings for your project</CardDescription>
  </CardHeader>
  <CardContent>
    <ConfigForm />
  </CardContent>
  <CardFooter>
    <Button>Save</Button>
  </CardFooter>
</Card>
```

### 3. Input Components

**Usage**: Text input, path selection, configuration values

```tsx
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function PathInput() {
  const [path, setPath] = useState("");

  return (
    <div className="space-y-2">
      <Label htmlFor="path">Target Path</Label>
      <Input
        id="path"
        type="text"
        value={path}
        onChange={(e) => setPath(e.target.value)}
        placeholder="/path/to/project"
      />
    </div>
  );
}
```

**Specialized inputs**:
```tsx
// Directory selector
import * as Dialog from "@tauri-apps/api/dialog";

async function selectDirectory() {
  const selected = await Dialog.open({
    directory: true,
    multiple: false,
  });
  if (selected) setPath(selected as string);
}

// File selector
async function selectFile() {
  const selected = await Dialog.open({
    multiple: false,
  });
  if (selected) setFile(selected as string);
}
```

### 4. Select Component

**Usage**: Dropdown selection, configuration modes

```tsx
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function ModeSelect() {
  const [mode, setMode] = useState("full");

  return (
    <Select value={mode} onValueChange={setMode}>
      <SelectTrigger>
        <SelectValue placeholder="Select mode" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="full">Full</SelectItem>
        <SelectItem value="minimal">Minimal</SelectItem>
        <SelectItem value="custom">Custom</SelectItem>
      </SelectContent>
    </Select>
  );
}
```

### 5. Switch Component

**Usage**: Toggle settings, boolean options

```tsx
import { Switch } from "@/components/ui/switch";

function SkillsToggle() {
  const [enabled, setEnabled] = useState(true);

  return (
    <div className="flex items-center space-x-2">
      <Switch
        id="skills"
        checked={enabled}
        onCheckedChange={setEnabled}
      />
      <Label htmlFor="skills">Install Skills</Label>
    </div>
  );
}
```

### 6. Textarea Component

**Usage**: Multi-line text, prompt preview, code blocks

```tsx
import { Textarea } from "@/components/ui/textarea";

function PromptPreview({ prompt }: { prompt: string }) {
  return (
    <div className="space-y-2">
      <Label>Generated Command</Label>
      <Textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        rows={15}
        className="font-mono text-sm"
        placeholder="Generated command will appear here..."
      />
    </div>
  );
}
```

### 7. Alert Component

**Usage**: Status messages, errors, warnings

```tsx
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

function ErrorMessage({ error }: { error: string }) {
  return (
    <Alert variant="destructive">
      <AlertCircle className="h-4 w-4" />
      <AlertTitle>Error</AlertTitle>
      <AlertDescription>{error}</AlertDescription>
    </Alert>
  );
}

function SuccessMessage({ message }: { message: string }) {
  return (
    <Alert>
      <AlertTitle>Success</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}
```

### 8. Progress Component

**Usage**: Loading states, progress tracking

```tsx
import { Progress } from "@/components/ui/progress";

function InitializationProgress({ progress }: { progress: number }) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span>Initializing...</span>
        <span>{progress}%</span>
      </div>
      <Progress value={progress} />
    </div>
  );
}
```

### 9. Tabs Component

**Usage**: organizing related content, configuration sections

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function ConfigurationTabs() {
  return (
    <Tabs defaultValue="mcp">
      <TabsList>
        <TabsTrigger value="mcp">MCP</TabsTrigger>
        <TabsTrigger value="env">Environment</TabsTrigger>
        <TabsTrigger value="skills">Skills</TabsTrigger>
      </TabsList>
      <TabsContent value="mcp">
        <MCPConfig />
      </TabsContent>
      <TabsContent value="env">
        <EnvConfig />
      </TabsContent>
      <TabsContent value="skills">
        <SkillsConfig />
      </TabsContent>
    </Tabs>
  );
}
```

### 10. Dialog Component

**Usage**: Modals, confirmations, detailed forms

```tsx
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

function SaveConfigDialog() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Save Configuration</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Save Configuration</DialogTitle>
          <DialogDescription>
            Save current configuration for future use
          </DialogDescription>
        </DialogHeader>
        <ConfigNameInput />
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

## Layout Patterns

### Split Pane Layout

**Usage**: Config on left, preview on right

```tsx
function SplitLayout() {
  return (
    <div className="grid grid-cols-2 gap-6">
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Configuration</h2>
        <ConfigForm />
      </div>
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Preview</h2>
        <PromptPreview />
      </div>
    </div>
  );
}
```

### Wizard Layout

**Usage**: Multi-step processes

```tsx
function WizardLayout() {
  const [step, setStep] = useState(1);

  return (
    <div className="space-y-6">
      <Progress value={(step / totalSteps) * 100} />

      <Card>
        <CardHeader>
          <CardTitle>Step {step} of {totalSteps}</CardTitle>
          <CardDescription>{stepDescriptions[step]}</CardDescription>
        </CardHeader>
        <CardContent>
          {step === 1 && <Step1 />}
          {step === 2 && <Step2 />}
          {/* ... */}
        </CardContent>
        <CardFooter>
          <Button
            variant="outline"
            onClick={() => setStep(step - 1)}
            disabled={step === 1}
          >
            Previous
          </Button>
          <Button
            onClick={() => setStep(step + 1)}
            disabled={step === totalSteps}
          >
            Next
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
```

## Tauri-Specific Components

### File Dialog

```tsx
import * as Dialog from "@tauri-apps/api/dialog";

async function selectDirectory() {
  const selected = await Dialog.open({
    directory: true,
    multiple: false,
    title: "Select Project Directory",
  });

  if (selected) {
    setTargetPath(selected as string);
  }
}
```

### Clipboard Operations

```tsx
import { writeText } from "@tauri-apps/api/clipboard";

async function copyToClipboard(text: string) {
  await writeText(text);
  setCopied(true);
  setTimeout(() => setCopied(false), 2000);
}
```

### Native Notifications

```tsx
import { sendNotification } from "@tauri-apps/api/notification";

async function notifySuccess(message: string) {
  await sendNotification({
    title: "Success",
    body: message,
  });
}
```

## Styling Guidelines

### Tailwind Configuration

**Use consistent spacing scale**:
```tsx
// Spacing
className="space-y-4"  // 1rem between items
className="gap-2"      // 0.5rem gap
className="p-6"        // 1.5rem padding

// Typography
className="text-sm"     // 0.875rem
className="text-lg"     // 1.125rem
className="font-semibold"  // 600 weight
```

**Use consistent colors**:
```tsx
// Semantic colors
className="text-destructive"  // Error text
className="bg-muted"         // Background
className="border-border"    // Borders
```

### Responsive Design

```tsx
// Mobile-first responsive
<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
  <ConfigForm />
  <PromptPreview />
</div>

// Hide on mobile
<div className="hidden md:block">
  <SidePanel />
</div>
```

## Accessibility

### Keyboard Navigation

```tsx
// Ensure all interactive elements are keyboard accessible
<button
  onClick={handleAction}
  onKeyDown={(e) => {
    if (e.key === "Enter" || e.key === " ") {
      handleAction();
    }
  }}
>
  Action
</button>
```

### ARIA Labels

```tsx
<Input
  aria-label="Target project path"
  id="target-path"
  // ...
/>

<Switch
  aria-label="Enable Skills installation"
  id="skills-toggle"
  // ...
/>
```

### Focus Management

```tsx
import { useEffect, useRef } from "react";

function Modal() {
  const initialFocusRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    initialFocusRef.current?.focus();
  }, []);

  return (
    <div>
      <Input ref={initialFocusRef} />
    </div>
  );
}
```

## Resources

- **shadcn/ui Documentation**: https://ui.shadcn.com/
- **Radix UI Primitives**: https://www.radix-ui.com/primitives
- **Tauri API Reference**: https://tauri.app/v1/api/js/
- **Tailwind CSS**: https://tailwindcss.com/docs

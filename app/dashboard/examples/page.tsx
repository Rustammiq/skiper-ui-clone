"use client";
import { Card } from "../../../components/ui/card";
import { useState } from "react";

export default function ExamplesPage() {
    const [show3D, setShow3D] = useState(false);
    const [customCursor, setCustomCursor] = useState(true);
    const [enablePrint, setEnablePrint] = useState(true);

    return (
        <div className="space-y-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-foreground mb-2">
                    Examples
                </h1>
                <p className="text-foreground/70">
                    Voorbeelden en configuratie opties
                </p>
            </div>

            <div className="w-full max-w-4xl mx-auto space-y-8">
                {/* Configuration Panel */}
                <Card className="glass-card p-6">
                    <h2 className="text-2xl font-bold mb-6">Layout Configuration</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <label className="flex items-center space-x-3">
                            <input
                                type="checkbox"
                                checked={show3D}
                                onChange={(e) => setShow3D(e.target.checked)}
                                className="w-4 h-4 text-primary rounded focus:ring-blue-500"
                            />
                            <span>3D Background</span>
                        </label>
                        <label className="flex items-center space-x-3">
                            <input
                                type="checkbox"
                                checked={customCursor}
                                onChange={(e) => setCustomCursor(e.target.checked)}
                                className="w-4 h-4 text-primary rounded focus:ring-blue-500"
                            />
                            <span>Custom Cursor</span>
                        </label>
                        <label className="flex items-center space-x-3">
                            <input
                                type="checkbox"
                                checked={enablePrint}
                                onChange={(e) => setEnablePrint(e.target.checked)}
                                className="w-4 h-4 text-primary rounded focus:ring-blue-500"
                            />
                            <span>Print Support</span>
                        </label>
                    </div>
                </Card>

                {/* Feature Showcase */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="glass-card p-6">
                        <h3 className="text-xl font-semibold mb-4">Glassmorphism Cards</h3>
                        <p className="text-muted-foreground dark:text-muted-foreground mb-4">
                            Beautiful glass-like cards with backdrop blur effects.
                        </p>
                        <div className="space-y-2">
                            <div className="h-2 bg-primary dark:bg-primary rounded-full">
                                <div className="h-2 bg-primary rounded-full w-3/4"></div>
                            </div>
                            <div className="h-2 bg-chart-2 dark:bg-chart-2 rounded-full">
                                <div className="h-2 bg-chart-2 rounded-full w-1/2"></div>
                            </div>
                        </div>
                    </Card>

                    <Card className="glass-card p-6">
                        <h3 className="text-xl font-semibold mb-4">Interactive Elements</h3>
                        <p className="text-muted-foreground dark:text-muted-foreground mb-4">
                            Hover over buttons and links to see the custom cursor effects.
                        </p>
                        <div className="space-x-2">
                            <button className="px-4 py-2 bg-primary text-foreground rounded hover:bg-primary/90 transition-colors">
                                Hover Me
                            </button>
                            <button className="px-4 py-2 border border-border dark:border-border rounded hover:bg-background dark:hover:bg-accent transition-colors">
                                Another Button
                            </button>
                        </div>
                    </Card>
                </div>

                {/* Animation Demo */}
                <Card className="glass-card p-6">
                    <h3 className="text-xl font-semibold mb-4">Smooth Animations</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="fade-in p-4 bg-primary dark:bg-primary/30 rounded-lg">
                            <h4 className="font-semibold">Fade In</h4>
                            <p className="text-sm text-muted-foreground dark:text-muted-foreground">Smooth fade in effect</p>
                        </div>
                        <div className="animate-fade-in-fast p-4 bg-chart-2 dark:bg-chart-2/30 rounded-lg">
                            <h4 className="font-semibold">Fast Fade</h4>
                            <p className="text-sm text-muted-foreground dark:text-muted-foreground">Quick fade in animation</p>
                        </div>
                        <div className="p-4 bg-background dark:bg-accent/30 rounded-lg hover:scale-105 transition-transform">
                            <h4 className="font-semibold">Hover Scale</h4>
                            <p className="text-sm text-muted-foreground dark:text-muted-foreground">Hover to scale up</p>
                        </div>
                    </div>
                </Card>

                {/* Print Demo */}
                {enablePrint && (
                    <Card className="glass-card p-6">
                        <h3 className="text-xl font-semibold mb-4">Print Support</h3>
                        <p className="text-muted-foreground dark:text-muted-foreground mb-4">
                            This layout is optimized for printing and PDF export. 
                            Use the print button in the sidebar or Ctrl+P to test.
                        </p>
                        <div className="bg-yellow-100 dark:bg-yellow-900/30 p-4 rounded-lg">
                            <p className="text-sm">
                                <strong>Tip:</strong> Print styles automatically convert the layout to a clean, 
                                black and white format suitable for PDF export.
                            </p>
                        </div>
                    </Card>
                )}
            </div>
        </div>
    );
}

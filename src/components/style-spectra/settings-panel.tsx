
"use client";

import { SlidersHorizontal } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { type TryOnSettings, type QualityLevel } from '@/lib/types';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

interface SettingsPanelProps {
  settings: TryOnSettings;
  onSettingsChange: (settings: TryOnSettings) => void;
  clothingTypes: string[];
  qualityLevels: { value: QualityLevel, label: string, time: string }[];
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({
  settings,
  onSettingsChange,
  clothingTypes,
  qualityLevels,
}) => {
  const handleSwitchChange = (key: keyof TryOnSettings, checked: boolean) => {
    onSettingsChange({ ...settings, [key]: checked });
  };
  
  const handleSelectChange = (key: keyof TryOnSettings, value: string) => {
    onSettingsChange({ ...settings, [key]: value });
  };
  
  const advancedOptions = [
    { key: 'enhanceFitting', label: 'Enhanced Fitting', tooltip: 'Improves how the clothing drapes and fits the body using smart deformation algorithms.' },
    { key: 'preserveDetails', label: 'Preserve Details', tooltip: 'Maintains the clarity and features of the person\'s face and body using advanced image optimization.' },
    { key: 'lightingAdjustment', label: 'Lighting Adjustment', tooltip: 'Matches the lighting on the clothing to the person\'s photo.' },
    { key: 'shadowGeneration', label: 'Generate Shadows', tooltip: 'Adds realistic shadows for a more integrated look.' },
    { key: 'enable3D', label: '3D Visualization', tooltip: 'View the result in an interactive 3D model (Three.js powered).' },
  ] as const;


  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline">
          <SlidersHorizontal className="text-primary" />
          Configuration
        </CardTitle>
        <CardDescription>Adjust the settings for your virtual try-on.</CardDescription>
      </CardHeader>
      <CardContent>
         <Accordion type="single" collapsible defaultValue="item-1" className="w-full">
            <AccordionItem value="item-1">
                 <AccordionTrigger className="text-lg font-semibold">Basic Settings</AccordionTrigger>
                 <AccordionContent className="pt-4">
                     <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <Label htmlFor="quality-select">Quality & Speed</Label>
                        <Select
                          value={settings.qualityLevel}
                          onValueChange={(value) => handleSelectChange('qualityLevel', value)}
                        >
                          <SelectTrigger id="quality-select">
                            <SelectValue placeholder="Select quality..." />
                          </SelectTrigger>
                          <SelectContent>
                            {qualityLevels.map(level => (
                               <SelectItem key={level.value} value={level.value}>
                                 {level.label} ({level.time})
                               </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="clothing-type-select">Clothing Type</Label>
                        <Select
                          value={settings.clothingType}
                          onValueChange={(value) => handleSelectChange('clothingType', value)}
                        >
                          <SelectTrigger id="clothing-type-select">
                            <SelectValue placeholder="Select type..." />
                          </SelectTrigger>
                          <SelectContent>
                            {clothingTypes.map(type => (
                              <SelectItem key={type} value={type}>
                                {type.charAt(0).toUpperCase() + type.slice(1)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                 </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
                 <AccordionTrigger className="text-lg font-semibold">Advanced Options</AccordionTrigger>
                 <AccordionContent className="pt-4">
                     <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
                        <TooltipProvider>
                        {advancedOptions.map(option => (
                          <div key={option.key} className="flex items-center justify-between space-x-2 rounded-md border p-3 bg-muted/30">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Label htmlFor={option.key} className="flex-1 cursor-help">{option.label}</Label>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>{option.tooltip}</p>
                              </TooltipContent>
                            </Tooltip>
                            <Switch
                              id={option.key}
                              checked={settings[option.key]}
                              onCheckedChange={(checked) => handleSwitchChange(option.key, checked)}
                            />
                          </div>
                        ))}
                        </TooltipProvider>
                      </div>
                 </AccordionContent>
            </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
};

export default SettingsPanel;

    
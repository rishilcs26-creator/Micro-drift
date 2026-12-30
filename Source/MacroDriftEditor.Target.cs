using UnrealBuildTool;
using System.Collections.Generic;

public class MacroDriftEditorTarget : TargetRules
{
    public MacroDriftEditorTarget(TargetInfo Target) : base(Target)
    {
        Type = TargetType.Editor;
        DefaultBuildSettings = BuildSettingsVersion.V5;
        ExtraModuleNames.Add("MacroDrift");
    }
}

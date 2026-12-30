using UnrealBuildTool;
using System.Collections.Generic;

public class MacroDriftTarget : TargetRules
{
    public MacroDriftTarget(TargetInfo Target) : base(Target)
    {
        Type = TargetType.Game;
        DefaultBuildSettings = BuildSettingsVersion.V5;
        ExtraModuleNames.Add("MacroDrift");
    }
}

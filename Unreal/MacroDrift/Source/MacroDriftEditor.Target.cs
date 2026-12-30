using UnrealBuildTool;

public class MacroDriftEditorTarget : TargetRules
{
    public MacroDriftEditorTarget(TargetInfo Target) : base(Target)
    {
        Type = TargetType.Editor;
        DefaultBuildSettings = BuildSettingsVersion.V5;
        IncludeOrderVersion = EngineIncludeOrderVersion.Unreal5_6;
        ExtraModuleNames.Add("MacroDrift");
    }
}

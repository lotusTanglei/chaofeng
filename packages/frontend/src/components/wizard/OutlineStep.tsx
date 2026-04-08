import { useWizardStore } from '@/stores/wizard-store';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export function OutlineStep() {
  const { formData, updateFormData } = useWizardStore();
  const { outline } = formData;

  const handleOutlineChange = (index: number, field: 'title' | 'description', value: string) => {
    const newOutline = [...outline];
    newOutline[index] = { ...newOutline[index], [field]: value };
    updateFormData({ outline: newOutline });
  };

  if (!outline || outline.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-gray-400">
        <p>大纲尚未生成，请点击"生成大纲"按钮</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white mb-2">确认并编辑大纲</h2>
        <p className="text-gray-400">
          AI 为您规划了 {outline.length} 页幻灯片大纲，您可以在生成最终演示文稿前进行修改。
        </p>
      </div>

      <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-2">
        {outline.map((item, index) => (
          <div key={index} className="p-4 bg-slate-800/50 rounded-xl border border-white/5 space-y-3">
            <div className="flex items-center gap-3">
              <span className="text-cyan-500 font-bold text-lg w-8">#{index + 1}</span>
              <Input
                value={item.title}
                onChange={(e) => handleOutlineChange(index, 'title', e.target.value)}
                placeholder="页面标题"
                className="bg-slate-900 border-white/10 text-white font-medium"
              />
            </div>
            <div className="pl-11">
              <Textarea
                value={item.description}
                onChange={(e) => handleOutlineChange(index, 'description', e.target.value)}
                placeholder="页面内容概要"
                className="bg-slate-900 border-white/10 text-gray-300 h-20 resize-none"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
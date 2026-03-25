'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface APIKeyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function APIKeyDialog({ open, onOpenChange }: APIKeyDialogProps) {
  const { user, updateApiKey, deleteApiKey } = useAuthStore();
  const { toast } = useToast();
  
  const [apiKey, setApiKey] = useState('');
  const [apiUrl, setApiUrl] = useState('');
  const [apiModel, setApiModel] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 初始化表单状态
  useEffect(() => {
    if (open) {
      if (user?.hasApiKey) {
        setApiKey('********'); // 仅显示占位符
      } else {
        setApiKey('');
      }
      if (user?.apiUrl) {
        setApiUrl(user.apiUrl);
      }
      if (user?.apiModel) {
        setApiModel(user.apiModel);
      }
    }
  }, [open, user]);

  const handleSave = async () => {
    if (!apiKey.trim()) {
      toast({
        title: '保存失败',
        description: '请输入 API Key',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const keyToUpdate = apiKey === '********' ? '' : apiKey.trim();
      
      if (keyToUpdate === '' && user?.hasApiKey) {
        toast({
          title: '需要重新输入',
          description: '修改配置时请重新输入您的 API Key',
          variant: 'destructive',
        });
        setApiKey('');
        setIsSubmitting(false);
        return;
      }
      
      await updateApiKey(keyToUpdate, 'custom', apiUrl.trim(), apiModel.trim());
      toast({
        title: '保存成功',
        description: 'AI 密钥配置已更新',
        variant: 'success',
      });
      onOpenChange(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : '保存失败';
      toast({
        title: '保存失败',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('确认删除当前保存的 API Key 吗？')) return;
    
    setIsSubmitting(true);
    try {
      await deleteApiKey();
      toast({
        title: '删除成功',
        description: 'AI 密钥已清除',
        variant: 'success',
      });
      setApiKey('');
      onOpenChange(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : '删除失败';
      toast({
        title: '删除失败',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>配置 AI 密钥</DialogTitle>
          <DialogDescription>
            输入您的 API Base URL、模型名称和 API Key，以便在编辑器中使用 AI 生成功能。
            配置信息将加密存储在您的本地服务端。
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="apiUrl">Base URL</Label>
            <Input
              id="apiUrl"
              type="text"
              placeholder="例如: https://api.deepseek.com/v1"
              value={apiUrl}
              onChange={(e) => setApiUrl(e.target.value)}
              disabled={isSubmitting}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="apiModel">模型名称</Label>
            <Input
              id="apiModel"
              type="text"
              placeholder="例如: deepseek-chat"
              value={apiModel}
              onChange={(e) => setApiModel(e.target.value)}
              disabled={isSubmitting}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="apiKey">API Key</Label>
            <Input
              id="apiKey"
              type="password"
              placeholder={user?.hasApiKey ? "已配置 (输入新 Key 将覆盖)" : "sk-..."}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              disabled={isSubmitting}
            />
          </div>
        </div>

        <DialogFooter className="flex justify-between sm:justify-between items-center w-full">
          {user?.hasApiKey ? (
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={isSubmitting}
            >
              清除密钥
            </Button>
          ) : (
            <div></div> // 占位符
          )}
          
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              取消
            </Button>
            <Button
              type="button"
              onClick={handleSave}
              disabled={isSubmitting || (!apiKey.trim() && !user?.hasApiKey)}
              className="bg-neon-cyan text-black hover:bg-cyan-400"
            >
              {isSubmitting ? '保存中...' : '保存'}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
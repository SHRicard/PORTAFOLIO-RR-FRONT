import { FileText } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AddAction, EditActions, FieldError, FieldLabel, LabeledInput } from '@/admin/components/blog/parts';
import { useItemEditor } from '@/admin/components/blog/use-item-editor';
import { colors } from '@/admin/theme/colors';
import { fonts } from '@/admin/theme/fonts';
import { LIMITES_BLOG } from '@/features/blog/blogApi';
import { validarDocumento, type DocumentoForm } from '@/features/blog/validacion';

type Props = {
  items: DocumentoForm[];
  onChange: (items: DocumentoForm[]) => void;
  /** Errores del back o de guardar por documento: `url`, `titulo`. */
  errorsFor: (index: number) => Partial<Record<keyof DocumentoForm, string>>;
  /** Error de la lista entera. */
  error?: string;
};

/** PDFs adjuntos: una fila por documento; al tocarla se abre ahí mismo. */
export function DocumentsField({ items, onChange, errorsFor, error }: Props) {
  const editor = useItemEditor<DocumentoForm>({
    items,
    onChange,
    create: () => ({ url: '', titulo: '' }),
    validate: validarDocumento,
  });

  return (
    <View style={styles.field}>
      <FieldLabel aside={`${items.length}/${LIMITES_BLOG.documentos}`}>documentos (pdf)</FieldLabel>

      {items.map((documento, index) => {
        const itemErrors = errorsFor(index);
        if (index === editor.editingIndex) {
          return (
            <View key={index} style={styles.editing}>
              <FieldLabel active>{`pdf ${index + 1} · editando`}</FieldLabel>
              <LabeledInput
                label="título"
                value={documento.titulo}
                onChangeText={(titulo) => editor.update({ titulo })}
                maxLength={LIMITES_BLOG.tituloDocumento}
                accessibilityLabel={`Título del pdf ${index + 1}`}
                placeholder="ej. Manual de uso"
                autoFocus
                error={editor.localErrors.titulo ?? itemErrors.titulo}
              />
              <LabeledInput
                label="url"
                value={documento.url}
                onChangeText={(url) => editor.update({ url })}
                maxLength={LIMITES_BLOG.url}
                accessibilityLabel={`URL del pdf ${index + 1}`}
                placeholder="https://…"
                variant="mono"
                keyboardType="url"
                error={editor.localErrors.url ?? itemErrors.url}
              />
              <EditActions onCancel={editor.cancel} onDone={editor.done} onRemove={editor.remove} />
            </View>
          );
        }

        const message = itemErrors.titulo ?? itemErrors.url;
        const hasUrl = Boolean(documento.url.trim());
        return (
          <View key={index} style={styles.item}>
            <Pressable
              onPress={() => editor.open(index)}
              disabled={editor.editingIndex !== null}
              accessibilityRole="button"
              accessibilityLabel={`${documento.titulo || 'Documento sin título'}, ${hasUrl ? 'con url' : 'sin url'}`}
              style={({ pressed }) => [styles.row, message && styles.rowError, pressed && styles.pressed]}>
              <FileText size={18} strokeWidth={1.75} color={colors.blogTextMuted} />
              <Text style={[styles.title, !documento.titulo && styles.titleEmpty]} numberOfLines={1}>
                {documento.titulo || 'sin título'}
              </Text>
              <Text style={[styles.status, hasUrl && styles.statusReady]}>{hasUrl ? '● con url' : '○ sin url'}</Text>
            </Pressable>
            <FieldError message={message} />
          </View>
        );
      })}

      {items.length < LIMITES_BLOG.documentos && editor.editingIndex === null ? (
        <AddAction label="agregar pdf" onPress={editor.add} />
      ) : null}
      <FieldError message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 10,
  },
  item: {
    gap: 4,
  },
  row: {
    minHeight: 48,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: colors.blogRule,
    backgroundColor: colors.blogBar,
  },
  rowError: {
    borderColor: colors.blogDanger,
  },
  pressed: {
    opacity: 0.6,
  },
  title: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.blogText,
  },
  titleEmpty: {
    color: colors.blogTextMuted,
  },
  status: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.blogTextMuted,
  },
  statusReady: {
    color: colors.blogAccent,
  },
  editing: {
    paddingVertical: 4,
    gap: 12,
  },
});

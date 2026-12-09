# מרוץ ערוץ הלוח 3D

משחק ריצה תלת-ממדי מהיר (Three.js + React + TypeScript) לקידום **ערוץ הלוח**.

## פריסה מהירה ב-GitHub Pages (ללא צורך בתיקיות נסתרות!)

הפרויקט כולל כבר תיקיית `docs/` בנויה ומוכנה להרצה ישירות ב-GitHub Pages:

1. העלו את כל קבצי הפרויקט (כולל תיקיית `docs/`) למאגר שלכם ב-GitHub.
2. היכנסו ל-**Settings → Pages**.
3. תחת **Build and deployment → Source** השאירו **Deploy from a branch**.
4. בחרו בענף **`main`** ובתיקייה **`/docs`**, ולחצו **Save**.
5. תוך כדקה המשחק יעלה לאוויר ויעבוד בלי שגיאות 404!

---

## חלופה מתקדמת: בנייה אוטומטית ב-GitHub Actions (אם תערכו את הקוד בעתיד)

אם העליתם את הקבצים בגרירה לדפדפן, תיקיית `.github` הנסתרת לרוב לא מועלית. כדי שהאתר ייבנה מחדש אוטומטית בכל שינוי:
1. ב-GitHub לחצו **Add file → Create new file**.
2. בשם הקובץ הקלידו `.github/workflows/deploy.yml` והדביקו את תוכן קובץ ה-workflow.
3. ב-**Settings → Pages** שנו את **Source** ל-**GitHub Actions**.

## הרצה מקומית במחשב (גם אופליין)

```bash
npm install
npm run dev
```
